<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useAuth } from "./composables/useAuth";

const { user, loading, error, emailStatus, fetchProfile, login, register, logout, loginWithOAuth } = useAuth();
const showRawPayload = ref<boolean>(false);

const avatarUrl = computed<string | undefined>(
  () => user.value?.picture || user.value?.avatar_url
);

const displayName = computed<string>(
  () => user.value?.name || user.value?.login || "Authenticated User"
);

const avatarInitial = computed<string>(() =>
  (user.value?.name || user.value?.email || "U").charAt(0).toUpperCase()
);

const isRegister = ref(false);
const form = ref({ name: "", email: "", password: "" });

async function submit() {
  const { name, email, password } = form.value;
  await (isRegister.value ? register(name, email, password) : login(email, password));
  form.value.password = "";
}

onMounted(() => {
  void fetchProfile();
});
</script>

<template>
  <main class="container">
    <section class="card">
      <div v-if="error" class="alert" role="alert">
        {{ error }}
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="state-box">
        <div class="spinner" aria-hidden="true"></div>
        <p>Checking session...</p>
      </div>

      <!-- Authenticated Profile View -->
      <div v-else-if="user" class="profile">
        <div class="profile-header">
          <img
            v-if="avatarUrl"
            :src="avatarUrl"
            :alt="displayName"
            class="avatar"
            referrerpolicy="no-referrer"
          />
          <div v-else class="avatar placeholder">
            {{ avatarInitial }}
          </div>

          <div class="identity">
            <h1>{{ displayName }}</h1>
            <p v-if="user.email" class="email">{{ user.email }}</p>
            <span class="badge">{{ user.authProvider === "jwt" ? "Signed in with email" : "Signed in with GitHub" }}</span>
            <p v-if="emailStatus !== 'idle' && emailStatus !== 'not_found'" class="email-status" role="status">
              {{ emailStatus === "pending" ? "Sending your welcome email..." : emailStatus === "completed" ? "Welcome email sent" : "Welcome email failed" }}
            </p>
          </div>
        </div>

        <div class="actions">
          <button
            type="button"
            class="btn secondary"
            @click="showRawPayload = !showRawPayload"
          >
            {{ showRawPayload ? "Hide" : "Inspect" }} Profile Payload
          </button>
          <button type="button" class="btn danger" @click="logout">
            Sign Out
          </button>
        </div>

        <pre v-if="showRawPayload" class="payload">{{
          JSON.stringify(user, null, 2)
        }}</pre>
      </div>

      <!-- Unauthenticated Login View -->
      <div v-else class="login">
        <h1>{{ isRegister ? "Create account" : "Welcome" }}</h1>
        <form class="form" @submit.prevent="submit">
          <input v-if="isRegister" v-model="form.name" placeholder="Name" aria-label="Name" autocomplete="name" required />
          <input v-model="form.email" type="email" placeholder="Email" aria-label="Email" autocomplete="email" required />
          <input v-model="form.password" type="password" placeholder="Password" aria-label="Password" minlength="8"
            :autocomplete="isRegister ? 'new-password' : 'current-password'" required />
          <button type="submit" class="btn primary">{{ isRegister ? "Create account" : "Sign in" }}</button>
        </form>
        <button type="button" class="link" @click="isRegister = !isRegister">
          {{ isRegister ? "I already have an account" : "Create an account" }}
        </button>
        <p class="subtitle">or</p>
        <button type="button" class="btn secondary wide" @click="loginWithOAuth">Continue with GitHub</button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.container {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: #f4f6f9;
  font-family: system-ui, -apple-system, sans-serif;
  color: #1e293b;
}

.card {
  width: 100%;
  max-width: 440px;
  background: #ffffff;
  border-radius: 14px;
  padding: 2rem;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.08);
}

.alert {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 1.25rem;
  font-size: 0.9rem;
}

.state-box,
.login {
  text-align: center;
}

.login h1 {
  margin: 0 0 0.5rem;
  font-size: 1.6rem;
}

.subtitle {
  margin: 0 0 1.75rem;
  color: #64748b;
  line-height: 1.5;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.avatar {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.avatar.placeholder {
  display: grid;
  place-items: center;
  background: #2563eb;
  color: #ffffff;
  font-size: 1.5rem;
  font-weight: 600;
}

.identity h1 {
  margin: 0;
  font-size: 1.25rem;
}

.email {
  margin: 0.25rem 0 0.5rem;
  color: #64748b;
  font-size: 0.9rem;
}

.email-status { margin: 0.5rem 0 0; font-size: 0.85rem; color: #475569; }
.badge {
  display: inline-block;
  background: #ecfdf5;
  color: #047857;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
}

.actions {
  display: flex;
  gap: 0.75rem;
}

.btn {
  flex: 1;
  padding: 0.7rem 1rem;
  border-radius: 8px;
  border: none;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.btn:hover {
  opacity: 0.9;
}

.btn.primary {
  width: 100%;
  background: #2563eb;
  color: #ffffff;
}

.btn.secondary {
  background: #e2e8f0;
  color: #1e293b;
}

.btn.danger {
  background: #ef4444;
  color: #ffffff;
}

.payload {
  margin-top: 1.25rem;
  padding: 1rem;
  background: #0f172a;
  color: #e2e8f0;
  border-radius: 8px;
  font-size: 0.8rem;
  overflow-x: auto;
}

.spinner {
  width: 28px;
  height: 28px;
  margin: 0 auto 0.75rem;
  border: 3px solid #e2e8f0;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.card { color-scheme: light; }
.card h1 { color: #1e293b; }
.form { display: grid; gap: 0.75rem; margin-top: 1rem; }
.form input { padding: 0.7rem; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
.link { margin: 0.75rem 0; background: none; border: none; color: #2563eb; cursor: pointer; }
.wide { width: 100%; }
.login .subtitle { margin-bottom: 0.75rem; }
</style>