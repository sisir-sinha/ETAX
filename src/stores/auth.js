import { reactive, computed } from "vue";
import { supabase, hasSupabase } from "../lib/supabase";

/* ---------------------------------------------------------------------------
   Staff authentication.

   supabase-js stores the session (access token + refresh token) itself and
   sends `Authorization: Bearer <access_token>` with every request; Postgres
   RLS then authorises or rejects each row. Nothing here ever handles a
   service-role key, and tokens are automatically refreshed on expiry.
--------------------------------------------------------------------------- */

export const state = reactive({
  ready: false, // initial session restore finished
  user: null, // { id, email }
  profile: null, // { full_name, role }
  loading: false,
  error: "",
  sessionExpiresAt: null,
});

export const isSignedIn = computed(() => Boolean(state.user));
export const role = computed(() => state.profile?.role || "anon");
export const isStaff = computed(() => ["admin", "editor"].includes(role.value));
export const isAdmin = computed(() => role.value === "admin");

/** Session lifetime label for the dashboard header. */
export const sessionLabel = computed(() => {
  if (!state.sessionExpiresAt) return "";
  const mins = Math.max(0, Math.round((state.sessionExpiresAt - Date.now()) / 60000));
  return mins > 60 ? `${Math.round(mins / 60)}h valid` : `${mins}m valid`;
});

async function loadProfile() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id,email,full_name,role")
    .eq("id", state.user.id)
    .maybeSingle();
  if (error) throw error;
  state.profile = data || { id: state.user.id, email: state.user.email, role: "viewer", full_name: null };
}

async function applySession(session) {
  if (!session?.user) {
    state.user = null;
    state.profile = null;
    state.sessionExpiresAt = null;
    return;
  }
  state.user = { id: session.user.id, email: session.user.email };
  state.sessionExpiresAt = session.expires_at ? session.expires_at * 1000 : null;
  await loadProfile();
}

/** Restore an existing session on boot and keep it in sync. */
export async function initAuth() {
  if (!hasSupabase) {
    state.ready = true;
    return;
  }
  try {
    const { data } = await supabase.auth.getSession();
    await applySession(data.session);
  } finally {
    state.ready = true;
  }

  supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === "SIGNED_OUT") {
      state.user = null;
      state.profile = null;
      state.sessionExpiresAt = null;
      return;
    }
    if (session) {
      state.sessionExpiresAt = session.expires_at ? session.expires_at * 1000 : null;
      if (!state.user || state.user.id !== session.user.id) await applySession(session);
    }
    if (event === "TOKEN_REFRESHED" && session) {
      state.sessionExpiresAt = session.expires_at ? session.expires_at * 1000 : null;
    }
  });
}

export async function signIn(email, password) {
  state.loading = true;
  state.error = "";
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email).trim().toLowerCase(),
      password,
    });
    if (error) throw error;
    await applySession(data.session);
    // Stamp the login for the audit trail (best effort).
    supabase
      .from("profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", data.user.id)
      .then(() => {});
    return { ok: true };
  } catch (err) {
    state.error = friendlyAuthError(err);
    return { ok: false, error: state.error };
  } finally {
    state.loading = false;
  }
}

export async function signOut() {
  await supabase.auth.signOut();
  state.user = null;
  state.profile = null;
  state.sessionExpiresAt = null;
}

export async function sendReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(String(email).trim().toLowerCase(), {
    redirectTo: `${location.origin}/dashboard/reset`,
  });
  if (error) throw new Error(friendlyAuthError(error));
  return true;
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(friendlyAuthError(error));
  return true;
}

function friendlyAuthError(err) {
  const msg = (err?.message || "").toLowerCase();
  if (msg.includes("invalid login")) return "Wrong e-mail or password.";
  if (msg.includes("email not confirmed")) return "This account has not confirmed its e-mail yet.";
  if (msg.includes("rate limit") || msg.includes("too many"))
    return "Too many attempts. Please wait a minute and try again.";
  if (msg.includes("failed to fetch")) return "Cannot reach Supabase — check the connection.";
  return err?.message || "Sign-in failed.";
}

/** Record an audit entry for a dashboard action. */
export async function audit(action, entity, entityId, detail = {}) {
  if (!hasSupabase || !state.user) return;
  try {
    await supabase.from("audit_log").insert({
      actor: state.user.id,
      actor_email: state.user.email,
      action,
      entity,
      entity_id: entityId ? String(entityId) : null,
      detail,
    });
  } catch {
    /* auditing must never break the UI */
  }
}
