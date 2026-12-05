// Single gateway to the backend. The access token lives ONLY in this module's memory
// (never localStorage/sessionStorage); the refresh token is an httpOnly cookie the browser handles.
const API = import.meta.env.VITE_API_URL ?? ""; // empty = same origin (Vite proxy in dev, Vercel rewrite in prod)

export interface AuthUser { id: string; name: string; email: string; role: "admin" | "manager" | "sales" }

export class ApiError extends Error {
  constructor(public status: number, public code: string, public issues?: { path: string; message: string }[]) {
    super(code);
  }
}

let accessToken: string | null = null;
let refreshing: Promise<AuthUser | null> | null = null;
let onLoggedOut: (() => void) | null = null;
export const setLogoutHandler = (fn: () => void) => { onLoggedOut = fn; };

/** Single-flight: parallel callers share one refresh, otherwise token-reuse detection would revoke the session. */
export function refreshSession(): Promise<AuthUser | null> {
  refreshing ??= fetch(`${API}/api/auth/refresh`, { method: "POST", credentials: "include" })
    .then(async (r) => {
      if (!r.ok) { accessToken = null; return null; }
      const d = await r.json();
      accessToken = d.accessToken;
      return d.user as AuthUser;
    })
    .catch(() => null)
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const send = () => fetch(`${API}/api${path}`, {
    method: opts.method ?? "GET",
    credentials: "include",
    headers: {
      ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  let r = await send();
  if (r.status === 401) {
    const u = await refreshSession();
    if (!u) { onLoggedOut?.(); throw new ApiError(401, "unauthorized"); }
    r = await send(); // retry once with the fresh token
  }
  if (r.status === 204) return undefined as T;
  const data = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, data?.error ?? "error", data?.issues);
  return data as T;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const r = await fetch(`${API}/api/auth/login`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, d?.error ?? "error");
  accessToken = d.accessToken;
  return d.user as AuthUser;
}

export async function logout() {
  await fetch(`${API}/api/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});
  accessToken = null;
}

/** Human-readable message for any thrown error. */
export function errorMessage(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.code === "validation_error" && e.issues?.length) return e.issues.map((i) => `${i.path}: ${i.message}`).join("; ");
    const map: Record<string, string> = {
      invalid_credentials: "Invalid email or password.", too_many_attempts: "Too many attempts. Try again in a few minutes.",
      rate_limited: "Too many requests. Slow down a little.", email_in_use: "That email is already in use.",
      forbidden: "You don't have permission to do that.", invalid_owner: "Invalid owner.", invalid_contact: "Invalid contact.",
    };
    return map[e.code] ?? "Something went wrong. Please try again.";
  }
  return "Can't reach the server. Check your connection.";
}
