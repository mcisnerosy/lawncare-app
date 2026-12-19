const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5072";

// The JWT lives only in this variable, never in localStorage, so injected scripts
// can't read it from storage. The tradeoff is that a page refresh signs you out.
let token: string | null = null;
let onSessionExpired = () => {};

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

// Every request goes through here so the token gets attached consistently,
// callers never touch headers or the base URL directly.
export async function apiFetch<T>(path: string, method = "GET", body?: unknown): Promise<T>
{
  const sentToken = token;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(sentToken ? { Authorization: `Bearer ${sentToken}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok)
  {
    // A 401 on a request that carried a token means the session ended,
    // a 401 without one is just a failed login.
    if (response.status === 401 && sentToken)
    {
      onSessionExpired();
    }

    throw new ApiError(response.status, await readInvalidFields(response));
  }

  return response.status === 204 ? (undefined as T) : response.json();
}
