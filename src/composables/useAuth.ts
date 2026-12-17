import { ref } from "vue";
import type { UserProfile } from "../types/auth";
import { authService } from "../services/auth.service";
const user = ref<UserProfile | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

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

  const login = (email: string, password: string) =>
    run(async () => { await authService.login(email, password); await fetchProfile(); });
  const register = (name: string, email: string, password: string) =>
    run(async () => { await authService.register(name, email, password); await fetchProfile(); });
  const logout = () =>
    run(async () => { await authService.logout(); user.value = null; });

  return { user, loading, error, fetchProfile, login, register, logout, loginWithOAuth: authService.startOAuth };
}