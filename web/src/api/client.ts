const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5072";

// The access token lives only in this variable, where injected scripts can't read it
// from storage. Page refreshes get a new one through the HttpOnly refresh cookie.
let token: string | null = null;
let onSessionExpired = () => {};
let pendingRestore: Promise<boolean> | null = null;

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

  constructor(status: number, invalidFields: string[])
  {
    super(`Request failed with status ${status}`);
    this.status = status;
    this.invalidFields = invalidFields;
  }
}

// Validation failures name the bad fields in PascalCase, forms use camelCase.
async function readInvalidFields(response: Response): Promise<string[]>
{
  const body = await response.json().catch(() => null);
  return Object.keys(body?.errors ?? {}).map((name) => name.charAt(0).toLowerCase() + name.slice(1));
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

async function requestNewToken(): Promise<boolean>
{
  const response = await send("/api/auth/refresh", "POST");

  if (response.status === 401)
  {
    return false;
  }

  if (!response.ok)
  {
    throw new ApiError(response.status, []);
  }

  token = (await response.json()).token;
  return true;
}

// Resolves to whether the browser still has a valid session. Requests that expire
// at the same moment share one refresh instead of each starting their own.
export function restoreSession(): Promise<boolean>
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
    throw new ApiError(response.status, await readInvalidFields(response));
  }

  return response.status === 204 ? (undefined as T) : response.json();
}
