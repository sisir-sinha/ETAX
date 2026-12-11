<script setup>
import { ref, reactive, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { signIn, sendReset, state as auth } from "../../stores/auth";
import { hasSupabase } from "../../lib/supabase";
import { isEmail, passwordIssues } from "../../lib/validate";
import { notify } from "../../components/admin/ui";

const route = useRoute();
const router = useRouter();

const form = reactive({ email: "", password: "" });
const errors = reactive({ email: "", password: "" });
const busy = ref(false);
const showPassword = ref(false);
const mode = ref("login"); // login | forgot
const resetSent = ref(false);
const resetBusy = ref(false);
const resetEmail = ref("");
const pwIssues = ref([]);

onMounted(() => {
  if (auth.user) router.replace(route.query.next || "/dashboard");
  document.documentElement.setAttribute("data-theme", localStorage.getItem("etax_admin_theme") || "light");
});

async function submit() {
  errors.email = !isEmail(form.email) ? "Enter a valid e-mail address." : "";
  errors.password = !form.password ? "Enter your password." : "";
  if (errors.email || errors.password) return;

  busy.value = true;
  const res = await signIn(form.email, form.password);
  busy.value = false;

  if (!res.ok) {
    errors.password = res.error;
    return;
  }
  if (!["admin", "editor"].includes(auth.profile?.role)) {
    errors.password = "Signed in, but this account has no dashboard access. Ask an administrator to grant a role.";
    return;
  }
  notify(`Welcome back, ${auth.profile?.full_name?.split(" ")[0] || "admin"}.`);
  router.replace(String(route.query.next || "/dashboard"));
}

async function requestReset() {
  if (!isEmail(resetEmail.value)) {
    errors.email = "Enter the e-mail on your account.";
    return;
  }
  resetBusy.value = true;
  try {
    await sendReset(resetEmail.value);
    resetSent.value = true;
  } catch (e) {
    errors.email = e.message;
  } finally {
    resetBusy.value = false;
  }
}

function checkStrength() {
  pwIssues.value = passwordIssues(form.password);
}
</script>

<template>
  <div class="adm" data-theme="light">
    <div class="a-login">
      <aside class="a-login-art">
        <div>
          <a href="/" style="display: inline-flex; align-items: center; gap: 0.6rem; margin-bottom: 3rem">
            <span class="mark" style="width: 40px; height: 40px; border-radius: 11px; display: grid; place-items: center; background: linear-gradient(135deg, #f26522, #d94f12); color: #fff">
              <i class="fa-solid fa-scale-balanced"></i>
            </span>
            <strong style="font-family: var(--a-head); font-size: 1.15rem; color: #fff">ETAX</strong>
          </a>
          <h2>Everything on the website, in one secure place.</h2>
          <p>Publish services, case studies and articles, watch traffic, and answer every enquiry — without touching code.</p>
          <ul>
            <li><i class="fa-solid fa-shield-halved"></i> Bearer-token sessions with row-level security</li>
            <li><i class="fa-solid fa-pen-to-square"></i> Live content editing, no deploy needed</li>
            <li><i class="fa-solid fa-chart-line"></i> Traffic, lead and conversion analytics</li>
            <li><i class="fa-solid fa-file-export"></i> One-click CSV &amp; printable reports</li>
          </ul>
        </div>
        <p class="a-small" style="color: #6f8aa5">© {{ new Date().getFullYear() }} ETAX Consultants Ltd. · Secure area</p>
      </aside>

      <main class="a-login-form">
        <div class="a-login-card">
          <template v-if="mode === 'login'">
            <span class="a-badge primary"><i class="fa-solid fa-lock"></i> Staff access</span>
            <h1 style="margin-top: 0.8rem">Sign in</h1>
            <p>Use the e-mail and password issued to your ETAX account.</p>

            <div v-if="!hasSupabase" class="a-alert warn">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <div>Supabase is not configured. Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</div>
            </div>

            <form novalidate @submit.prevent="submit">
              <div class="a-field">
                <label for="email">E-mail</label>
                <input
                  id="email"
                  v-model="form.email"
                  class="a-input"
                  :class="{ err: errors.email }"
                  type="email"
                  autocomplete="username"
                  placeholder="you@etax.com.bd"
                  @input="errors.email = ''"
                />
                <p v-if="errors.email" class="err">{{ errors.email }}</p>
              </div>

              <div class="a-field">
                <label for="password">Password</label>
                <div style="display: flex; gap: 0.4rem">
                  <input
                    id="password"
                    v-model="form.password"
                    class="a-input"
                    :class="{ err: errors.password }"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    placeholder="••••••••••"
                    @input="errors.password = ''; checkStrength()"
                  />
                  <button type="button" class="a-btn" :aria-label="showPassword ? 'Hide' : 'Show'" @click="showPassword = !showPassword">
                    <i :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"></i>
                  </button>
                </div>
                <p v-if="form.password && pwIssues.length" class="hint">
                  Password should contain {{ pwIssues.join(", ") }}.
                </p>
                <p v-if="errors.password" class="err">{{ errors.password }}</p>
              </div>

              <button class="a-btn primary" type="submit" style="width: 100%; padding: 0.7rem" :disabled="busy || !hasSupabase">
                <i v-if="busy" class="fa-solid fa-circle-notch fa-spin"></i>
                <i v-else class="fa-solid fa-arrow-right-to-bracket"></i>
                {{ busy ? "Signing in…" : "Sign in securely" }}
              </button>
            </form>

            <div style="display: flex; justify-content: space-between; margin-top: 1rem; font-size: 12.5px">
              <button class="a-btn ghost sm" @click="mode = 'forgot'">Forgot password?</button>
              <a class="a-btn ghost sm" href="/"><i class="fa-solid fa-arrow-left"></i> Back to site</a>
            </div>
          </template>

          <template v-else>
            <h1>Reset password</h1>
            <p>We'll e-mail you a secure, single-use link.</p>
            <div v-if="resetSent" class="a-alert ok">
              <i class="fa-solid fa-circle-check"></i>
              <div>If that address has an account, a reset link is on its way. Check your inbox and spam.</div>
            </div>
            <div class="a-field">
              <label for="resetEmail">E-mail</label>
              <input id="resetEmail" v-model="resetEmail" class="a-input" :class="{ err: errors.email }" type="email" placeholder="you@etax.com.bd" />
              <p v-if="errors.email" class="err">{{ errors.email }}</p>
            </div>
            <button class="a-btn primary" style="width: 100%" :disabled="resetBusy" @click="requestReset">
              {{ resetBusy ? "Sending…" : "Send reset link" }}
            </button>
            <button class="a-btn ghost sm" style="margin-top: 0.7rem" @click="mode = 'login'; resetSent = false">
              <i class="fa-solid fa-arrow-left"></i> Back to sign in
            </button>
          </template>

          <p class="a-small a-muted" style="margin-top: 2rem; text-align: center">
            Protected by Supabase Auth · sessions use short-lived bearer tokens
          </p>
        </div>
      </main>
    </div>
  </div>
</template>
