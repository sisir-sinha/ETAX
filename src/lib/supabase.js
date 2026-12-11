import { createClient } from "@supabase/supabase-js";

/* ----------------------------------------------------------------------------
   Supabase configuration

   Only the *publishable* (anon) key is shipped to the browser. It is safe by
   design: every table has row-level security, so the key alone can never read
   or write anything an anonymous visitor is not allowed to. `supabase-js`
   attaches the signed-in user's JWT as `Authorization: Bearer <access_token>`
   on every request and Postgres decides access from that JWT.

   A service-role key must NEVER be put here.
---------------------------------------------------------------------------- */
const url = import.meta.env.VITE_SUPABASE_URL || "https://hpudfbpsqemvhnsbsiwi.supabase.co";
const key =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_CrxSzE3xLfbkapMpL8Kzzw_fnFnhNS6";

// This client is browser-only; route smoke tests render Vue under Node without
// the browser WebSocket API and should use the bundled fallback content.
const isBrowser = typeof window !== "undefined" && typeof WebSocket !== "undefined";
export const hasSupabase = Boolean(url && key && !url.includes("YOUR-") && isBrowser);

export const supabase = hasSupabase
  ? createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "etax_admin_session",
        flowType: "pkce",
      },
      global: { headers: { "x-client-info": "etax-cms/3.0" } },
      db: { schema: "public" },
    })
  : null;

/* Small helper so callers can uniformly handle "not configured" and errors. */
export async function from(table) {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase.from(table);
}

export const storageUrl = (path) =>
  supabase ? supabase.storage.from("media").getPublicUrl(path).data.publicUrl : path;
