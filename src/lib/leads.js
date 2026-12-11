/* ============================================================
   Public form helpers — a thin wrapper over lib/public-api that
   keeps the dashboard's `leads` table as the single source of truth.

   kind mapping (public form → leads.kind):
     quote      → 'quote'
     callback   → 'callback'
     contact    → 'contact'
     subscriber → 'subscriber'
   ============================================================ */
import { submitLead } from "./public-api";

export async function saveLead(kind, data) {
  const mapped = kind === "subscribers" ? "subscriber" : kind === "messages" ? "contact" : kind;
  return submitLead(mapped, data);
}

/* ---------------- Comments (per article) ----------------
   Comments are stored server-side and moderated in the dashboard. The
   store keeps a small local cache as a fallback so a visitor who is
   offline (or while the project is unsecured) still sees their own note. */
export function getLocalComments(slug) {
  try {
    return JSON.parse(localStorage.getItem("etax_comments_" + slug) || "[]");
  } catch {
    return [];
  }
}

export function addLocalComment(slug, comment) {
  const list = getLocalComments(slug);
  list.push(comment);
  try {
    localStorage.setItem("etax_comments_" + slug, JSON.stringify(list));
  } catch {
    /* ignore */
  }
  return list;
}
