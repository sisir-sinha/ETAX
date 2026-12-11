<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { updatePassword, signOut } from "../../stores/auth";
import { passwordIssues } from "../../lib/validate";
import { notify } from "../../components/admin/ui";

const router = useRouter();
const pw = ref("");
const pw2 = ref("");
const busy = ref(false);
const error = ref("");

async function submit() {
  error.value = "";
  const issues = passwordIssues(pw.value);
  if (issues.length) {
    error.value = `Password needs ${issues.join(", ")}.`;
    return;
  }
  if (pw.value !== pw2.value) {
    error.value = "Passwords do not match.";
    return;
  }
  busy.value = true;
  try {
    await updatePassword(pw.value);
    await signOut();
    notify("Password updated — sign in with your new password.");
    router.replace({ name: "admin-login" });
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="adm" data-theme="light">
    <div class="a-login" style="grid-template-columns: 1fr">
      <main class="a-login-form">
        <div class="a-login-card">
          <h1>Choose a new password</h1>
          <p>Pick something long and unique — this account can edit the live website.</p>
          <div v-if="error" class="a-alert error"><i class="fa-solid fa-circle-exclamation"></i> {{ error }}</div>
          <div class="a-field">
            <label>New password</label>
            <input v-model="pw" class="a-input" type="password" autocomplete="new-password" />
            <p class="hint">At least 10 characters with upper, lower, number and symbol.</p>
          </div>
          <div class="a-field">
            <label>Confirm password</label>
            <input v-model="pw2" class="a-input" type="password" autocomplete="new-password" />
          </div>
          <button class="a-btn primary" style="width: 100%" :disabled="busy" @click="submit">
            {{ busy ? "Saving…" : "Update password" }}
          </button>
        </div>
      </main>
    </div>
  </div>
</template>
