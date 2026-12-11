import { supabase, hasSupabase } from "./supabase";
import { validateLead, validateComment } from "./validate";

/* ---------------------------------------------------------------------------
   Anonymous, write-only calls made by the public site.
   RLS on the server allows INSERT only — a visitor can never read anything
   back, so even a tampered browser cannot exfiltrate other people's data.
--------------------------------------------------------------------------- */

/** Stable per-browser id so analytics can count unique visitors without cookies. */
function sessionId() {
  const KEY = "etax_visitor";
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

const deviceOf = (ua) =>
  /mobile|android|iphone|ipad/i.test(ua) ? "mobile" : /tablet|ipad/i.test(ua) ? "tablet" : "desktop";

/** Fire-and-forget page-view tracking (respects Do-Not-Track). */
export async function trackPageView(path = location.pathname) {
  if (!hasSupabase) return;
  if (navigator.doNotTrack === "1") return;
  try {
    await supabase.from("page_views").insert({
      path: path.slice(0, 300),
      referrer: (document.referrer || "").slice(0, 300),
      session_id: sessionId(),
      device: deviceOf(navigator.userAgent),
    });
  } catch {
    /* analytics must never affect the visitor */
  }
}

/** Submit a lead. Validates first, then POSTs; rows are append-only. */
export async function submitLead(kind, raw) {
  const { ok, errors, value } = validateLead(kind, raw);
  if (!ok) return { ok: false, errors };

  if (!hasSupabase) {
    // Offline / not configured: keep the promise that the form "works".
    try {
      const key = "etax_offline_leads";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      list.push({ kind, ...value, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      /* ignore */
    }
    return { ok: true, offline: true };
  }

  const { error } = await supabase.from("leads").insert({
    kind,
    name: value.name || null,
    email: value.email || null,
    phone: value.phone || null,
    service: value.service || null,
    subject: value.subject || null,
    message: value.message || null,
    payload: { ...raw },
    status: "new",
    source_path: location.pathname.slice(0, 300),
    user_agent: navigator.userAgent.slice(0, 300),
  });

  if (error) {
    console.error("[etax] lead insert failed", error);
    return { ok: false, errors: { _: "Could not send right now — please call us instead." } };
  }
  return { ok: true };
}

/** Add a comment — lands as `pending` until a staff member approves it. */
export async function submitComment({ postSlug, name, email, body }) {
  if (!hasSupabase) return { ok: false, offline: true };
  const { error } = await supabase.from("comments").insert({
    post_slug: postSlug,
    name: name.slice(0, 120),
    email: email ? email.slice(0, 160) : null,
    body: body.slice(0, 4000),
    status: "pending",
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchComments(postSlug) {
  if (!hasSupabase) return [];
  const { data, error } = await supabase
    .from("comments")
    .select("id,name,body,created_at")
    .eq("post_slug", postSlug)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) return [];
  return data || [];
}
