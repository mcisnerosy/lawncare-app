import type { AccessToken, Role } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5072";

// The access token lives only in this variable, where injected scripts can't read it
// from storage. Page refreshes get a new one through the HttpOnly refresh cookie.
let token: string | null = null;
let onSessionExpired = () => {};
let pendingRestore: Promise<Role | null> | null = null;

export function setToken(newToken: string | null)
{
  token = newToken;
}

export function setSessionExpiredHandler(handler: () => void)
{
  onSessionExpired = handler;
}

export class ApiError extends Error
{
  status: number;
  invalidFields: string[];
  // Names the reason when the API has several for the same status.
  code?: string;
  // Finds this error in the server's logs.
  traceId?: string;

  constructor(status: number, invalidFields: string[], code?: string, traceId?: string)
  {
    super(`Request failed with status ${status}`);
    this.status = status;
    this.invalidFields = invalidFields;
    this.code = code;
    this.traceId = traceId;
  }
}

// Validation failures name the bad fields in PascalCase, forms use camelCase.
async function readError(response: Response): Promise<ApiError>
{
  const body = await response.json().catch(() => null);
  const invalidFields = Object.keys(body?.errors ?? {}).map((name) => name.charAt(0).toLowerCase() + name.slice(1));
  return new ApiError(response.status, invalidFields, body?.code, body?.traceId);
}

function send(path: string, method: string, body?: unknown): Promise<Response>
{
  return fetch(`${API_BASE_URL}${path}`, {
    method,
    // Sends the refresh cookie, which the browser limits to /api/auth.
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function requestNewToken(): Promise<Role | null>
{
  const response = await send("/api/auth/refresh", "POST");

  if (response.status === 401)
  {
    return null;
  }

  if (!response.ok)
  {
    throw new ApiError(response.status, []);
  }

  const session: AccessToken = await response.json();
  token = session.token;
  return session.role;
}

// Resolves to the role of the signed-in user, or null without a valid session. Requests that expire
// at the same moment share one refresh instead of each starting their own.
export function restoreSession(): Promise<Role | null>
{
  pendingRestore ??= requestNewToken().finally(() =>
  {
    pendingRestore = null;
  });

  return pendingRestore;
}

// Every request goes through here so the token gets attached consistently,
// callers never touch headers or the base URL directly.
export async function apiFetch<T>(path: string, method = "GET", body?: unknown): Promise<T>
{
  // Without a token, a 401 is just a failed login.
  const hadToken = token !== null;
  let response = await send(path, method, body);

  if (response.status === 401 && hadToken)
  {
    if (await restoreSession())
    {
      response = await send(path, method, body);
    }
    else
    {
      onSessionExpired();
    }
  }

  if (!response.ok)
  {
    throw await readError(response);
  }

  return response.status === 204 ? (undefined as T) : response.json();
}
