/* ============================================================
   Leads / messages / comments.

   Everything is persisted to localStorage so the forms work on a
   static deploy with no backend. If the project is configured with
   Supabase (VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY) leads are
   also POSTed to a `leads` table through the REST API — no SDK
   dependency, and the site keeps working if the call fails.
   ============================================================ */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const remoteEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY);

export async function saveLead(kind, data) {
  const entry = { ...data, kind, at: new Date().toISOString() };

  try {
    const k = "etax_" + kind;
    const arr = JSON.parse(localStorage.getItem(k) || "[]");
    arr.push(entry);
    localStorage.setItem(k, JSON.stringify(arr));
  } catch {
    /* storage unavailable — the visitor still gets a confirmation */
  }

  if (!remoteEnabled) return { ok: true, remote: false };

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ kind, payload: data }),
    });
    return { ok: res.ok, remote: true };
  } catch {
    return { ok: false, remote: true };
  }
}

/* ---------------- Comments (per article) ---------------- */
const SEED = [
  {
    name: "Sharif Uddin",
    date: "2 days ago",
    text: "Very practical. Filed my return following this checklist and got the acknowledgement the same day.",
  },
  {
    name: "Ms. Ferdousi Rahman",
    date: "5 days ago",
    text: "Please write a follow-up for small traders. Our association members ask these questions every week.",
  },
];

export function getComments(slug) {
  try {
    const raw = localStorage.getItem("etax_comments_" + slug);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return SEED;
}

export function addComment(slug, comment) {
  const list = getComments(slug).slice();
  list.push(comment);
  try {
    localStorage.setItem("etax_comments_" + slug, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}
