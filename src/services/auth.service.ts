import type { ProfileResponse, UserProfile } from "../types/auth";

export type EmailStatus = "pending" | "completed" | "failed" | "not_found";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function post(path: string, body?: object): Promise<void> {
  const res = await fetch(BASE + path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || "Request failed");
  }
}

let refreshing: Promise<boolean> | null = null;

// Parallel callers share one refresh, because each refresh token works only once.
function refresh(): Promise<boolean> {
  refreshing ??= fetch(`${BASE}/auth/refresh`, { method: "POST", credentials: "include" })
    .then((res) => res.ok)
    .finally(() => { refreshing = null; });
  return refreshing;
}

// Use this for every protected request.
async function authFetch(path: string): Promise<Response> {
  const send = () => fetch(BASE + path, { credentials: "include" });
  const res = await send();
  return res.status === 401 && (await refresh()) ? send() : res;
}

export const authService = {
  async getProfile(): Promise<UserProfile | null> {
    const res = await authFetch("/profile");
    return res.ok ? ((await res.json()) as ProfileResponse).user : null;
  },
  async getWelcomeEmailStatus(): Promise<EmailStatus> {
    const res = await authFetch("/jobs/welcome-email");
    if (!res.ok) throw new Error("Could not read email status");
    return ((await res.json()) as { state: EmailStatus }).state;
  },
  login: (email: string, password: string) => post("/auth/login", { email, password }),
  register: (name: string, email: string, password: string) =>
    post("/auth/register", { name, email, password }),
  logout: () => post("/auth/logout"),
  startOAuth: () => { window.location.href = `${BASE}/auth/login`; },
};