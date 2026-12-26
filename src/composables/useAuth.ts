import { ref } from "vue";
import { authService, type EmailStatus } from "../services/auth.service";
import type { UserProfile } from "../types/auth";

const user = ref<UserProfile | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);
const emailStatus = ref<EmailStatus | "idle">("idle");

export function useAuth() {
  async function fetchProfile() {
    const oauthError = new URLSearchParams(window.location.search).get("error");
    if (oauthError) {
      error.value = `Authentication failed: ${oauthError}`;
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    try {
      user.value = await authService.getProfile();
    } catch {
      error.value = "Unable to reach the authentication server.";
    } finally {
      loading.value = false;
    }
  }

  async function run(action: () => Promise<void>) {
    error.value = null;
    try {
      await action();
    } catch (e) {
      error.value = e instanceof Error ? e.message : "Request failed";
    }
  }

  // Poll every 2 seconds until the welcome email job is finished (max about 30 seconds).
  async function trackWelcomeEmail() {
    emailStatus.value = "pending";
    for (let i = 0; i < 15 && user.value; i++) {
      try {
        emailStatus.value = await authService.getWelcomeEmailStatus();
      } catch {
        emailStatus.value = "failed";
      }
      if (emailStatus.value !== "pending") return;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  const login = (email: string, password: string) =>
    run(async () => { await authService.login(email, password); await fetchProfile(); });
  const register = (name: string, email: string, password: string) =>
    run(async () => { await authService.register(name, email, password); await fetchProfile(); void trackWelcomeEmail(); });
  const logout = () =>
    run(async () => { await authService.logout(); user.value = null; emailStatus.value = "idle"; });

  return { user, loading, error, emailStatus, fetchProfile, login, register, logout, loginWithOAuth: authService.startOAuth };
}