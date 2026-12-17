import type { ProfileResponse, UserProfile } from "../types/auth";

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

export const authService = {
  async getProfile(): Promise<UserProfile | null> {
    const res = await fetch(`${BASE}/profile`, { credentials: "include" });
    return res.ok ? ((await res.json()) as ProfileResponse).user : null;
  },
  login: (email: string, password: string) => post("/auth/login", { email, password }),
  register: (name: string, email: string, password: string) =>
    post("/auth/register", { name, email, password }),
  logout: () => post("/logout"),
  startOAuth: () => {
    window.location.href = `${BASE}/auth/login`;
  },
};