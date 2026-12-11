import { supabase, hasSupabase } from "./supabase";
import { audit } from "../stores/auth";

/* ---------------------------------------------------------------------------
   Thin, typed-ish data-access layer used by the dashboard.

   Every call goes through supabase-js, which attaches the signed-in user's
   bearer token; row-level security is the real gatekeeper. These helpers add
   consistent error strings, pagination and audit logging on top.
--------------------------------------------------------------------------- */

const requireClient = () => {
  if (!supabase) throw new Error("Supabase is not configured.");
  return supabase;
};

function fail(error, context) {
  const message = error?.message || "Unknown error";
  console.error(`[etax:${context}]`, error);
  if (/row-level security|permission denied|not authorised/i.test(message))
    return new Error("Your account does not have permission for that action.");
  if (/jwt|token|session/i.test(message))
    return new Error("Session expired — please sign in again.");
  return new Error(message);
}

/* ------------------------------- Content -------------------------------- */

export async function listContent({ collection, status, search, from = 0, to = 49 } = {}) {
  let q = requireClient()
    .from("content")
    .select("id,collection,slug,title,status,sort_order,data,updated_at,updated_by", { count: "exact" })
    .order("collection")
    .order("sort_order");

  if (collection && collection !== "all") q = q.eq("collection", collection);
  if (status && status !== "all") q = q.eq("status", status);
  if (search) q = q.or(`title.ilike.%${search}%,slug.ilike.%${search}%`);

  const { data, error, count } = await q.range(from, to);
  if (error) throw fail(error, "content.list");
  return { rows: data || [], count: count || 0 };
}

export async function getContent(id) {
  const { data, error } = await requireClient().from("content").select("*").eq("id", id).maybeSingle();
  if (error) throw fail(error, "content.get");
  return data;
}

export async function createContent(row) {
  const { data: user } = await requireClient().auth.getUser();
  const payload = { ...row, updated_by: user?.user?.id ?? null };
  const { data, error } = await requireClient().from("content").insert(payload).select().single();
  if (error) throw fail(error, "content.create");
  audit("content.create", "content", data.id, { collection: data.collection, slug: data.slug });
  return data;
}

export async function updateContent(id, patch) {
  const { data: user } = await requireClient().auth.getUser();
  const { data, error } = await requireClient()
    .from("content")
    .update({ ...patch, updated_by: user?.user?.id ?? null })
    .eq("id", id)
    .select()
    .single();
  if (error) throw fail(error, "content.update");
  audit("content.update", "content", id, { fields: Object.keys(patch) });
  return data;
}

export async function deleteContent(id) {
  const { error } = await requireClient().from("content").delete().eq("id", id);
  if (error) throw fail(error, "content.delete");
  audit("content.delete", "content", id);
}

export async function reorderContent(rows) {
  const client = requireClient();
  const updates = rows.map(({ id, sort_order }) => client.from("content").update({ sort_order }).eq("id", id));
  const results = await Promise.all(updates);
  const bad = results.find((r) => r.error);
  if (bad) throw fail(bad.error, "content.reorder");
  audit("content.reorder", "content", null, { count: rows.length });
}

/* ------------------------------- Settings -------------------------------- */

export async function getSettings() {
  const { data, error } = await requireClient().from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (error) throw fail(error, "settings.get");
  return data?.data || {};
}

export async function saveSettings(data) {
  const { data: user } = await requireClient().auth.getUser();
  const { error } = await requireClient()
    .from("site_settings")
    .upsert({ id: 1, data, updated_by: user?.user?.id ?? null });
  if (error) throw fail(error, "settings.save");
  audit("settings.update", "site_settings", 1);
}

/* -------------------------------- Leads --------------------------------- */

export async function listLeads({ status, kind, search, from = 0, to = 49 } = {}) {
  let q = requireClient()
    .from("leads")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status && status !== "all") q = q.eq("status", status);
  if (kind && kind !== "all") q = q.eq("kind", kind);
  if (search)
    q = q.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%,message.ilike.%${search}%`);

  const { data, error, count } = await q.range(from, to);
  if (error) throw fail(error, "leads.list");
  return { rows: data || [], count: count || 0 };
}

export async function updateLead(id, patch) {
  const { data, error } = await requireClient().from("leads").update(patch).eq("id", id).select().single();
  if (error) throw fail(error, "leads.update");
  audit("lead.update", "leads", id, patch);
  return data;
}

export async function deleteLead(id) {
  const { error } = await requireClient().from("leads").delete().eq("id", id);
  if (error) throw fail(error, "leads.delete");
  audit("lead.delete", "leads", id);
}

/* ------------------------------- Comments ------------------------------- */

export async function listComments({ status = "all" } = {}) {
  let q = requireClient().from("comments").select("*").order("created_at", { ascending: false }).limit(300);
  if (status !== "all") q = q.eq("status", status);
  const { data, error } = await q;
  if (error) throw fail(error, "comments.list");
  return data || [];
}

export async function setCommentStatus(id, status) {
  const { error } = await requireClient().from("comments").update({ status }).eq("id", id);
  if (error) throw fail(error, "comments.update");
  audit("comment.moderate", "comments", id, { status });
}

export async function deleteComment(id) {
  const { error } = await requireClient().from("comments").delete().eq("id", id);
  if (error) throw fail(error, "comments.delete");
  audit("comment.delete", "comments", id);
}

/* --------------------------------- Media -------------------------------- */

export async function listMedia() {
  const { data, error } = await requireClient()
    .from("media")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw fail(error, "media.list");
  return data || [];
}

export async function uploadMedia(file) {
  const client = requireClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
  const allowed = ["jpg", "jpeg", "png", "webp", "gif", "avif", "pdf"];
  if (!allowed.includes(ext)) throw new Error(`.${ext} files are not allowed.`);
  const isImage = file.type.startsWith("image/");
  const maxBytes = isImage ? 3 * 1024 * 1024 : 8 * 1024 * 1024;
  if (file.size > maxBytes) throw new Error(isImage ? "Images must be 3 MB or smaller." : "PDF files must be 8 MB or smaller.");

  const { data: userData } = await client.auth.getUser();
  if (!userData?.user) throw new Error("Sign in to upload media.");

  let url;
  let path = null;
  if (isImage) {
    const { data: sessionData } = await client.auth.getSession();
    const token = sessionData?.session?.access_token;
    if (!token) throw new Error("Your session expired — please sign in again.");

    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
      reader.onerror = () => reject(new Error("Could not read the selected image."));
      reader.readAsDataURL(file);
    });
    const response = await fetch("/api/imgbb-upload", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: file.name, contentType: file.type, base64 }),
    });
    const hosted = await response.json().catch(() => ({}));
    if (!response.ok || !hosted.url) throw new Error(hosted.error || "Image hosting failed.");
    url = hosted.url;
  } else {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80);
    path = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}-${safeName}`;
    const { error: upErr } = await client.storage.from("media").upload(path, file, {
      cacheControl: "31536000",
      upsert: false,
      contentType: file.type,
    });
    if (upErr) throw fail(upErr, "media.upload");
    url = client.storage.from("media").getPublicUrl(path).data.publicUrl;
  }

  const { data, error } = await client
    .from("media")
    .insert({
      name: file.name,
      url,
      path,
      kind: isImage ? "image" : "pdf",
      size_bytes: file.size,
      created_by: userData.user.id,
    })
    .select()
    .single();
  if (error) throw fail(error, "media.insert");
  audit("media.upload", "media", data.id, { name: file.name, size: file.size, host: isImage ? "imgbb" : "supabase" });
  return data;
}

export async function deleteMedia(item) {
  const client = requireClient();
  if (item.path) await client.storage.from("media").remove([item.path]);
  const { error } = await client.from("media").delete().eq("id", item.id);
  if (error) throw fail(error, "media.delete");
  audit("media.delete", "media", item.id, { name: item.name });
}

/* ------------------------------- Analytics ------------------------------ */

export async function fetchOverview() {
  const { data, error } = await requireClient().rpc("dashboard_overview");
  if (error) throw fail(error, "analytics.overview");
  return data || {};
}

export async function fetchTimeseries(days = 30) {
  const { data, error } = await requireClient().rpc("timeseries", { days });
  if (error) throw fail(error, "analytics.timeseries");
  return data || [];
}

export async function fetchTop(days = 30) {
  const { data, error } = await requireClient().rpc("top_pages", { days, max_rows: 8 });
  if (error) throw fail(error, "analytics.top");
  return data || {};
}

export async function fetchMonthly(months = 12) {
  const { data, error } = await requireClient().rpc("monthly_report", { months });
  if (error) throw fail(error, "analytics.monthly");
  return data || [];
}

/* ------------------------------- Reports -------------------------------- */

export async function reportLeads({ from, to, status } = {}) {
  let q = requireClient()
    .from("leads")
    .select("id,kind,status,name,email,phone,service,created_at")
    .order("created_at", { ascending: false })
    .limit(5000);
  if (from) q = q.gte("created_at", from);
  if (to) q = q.lte("created_at", to);
  if (status && status !== "all") q = q.eq("status", status);
  const { data, error } = await q;
  if (error) throw fail(error, "report.leads");
  return data || [];
}

/* ------------------------------ Team/users ------------------------------ */

export async function listProfiles() {
  const { data, error } = await requireClient()
    .from("profiles")
    .select("id,email,full_name,role,last_login_at,created_at")
    .order("created_at");
  if (error) throw fail(error, "profiles.list");
  return data || [];
}

export async function setRole(email, newRole) {
  const { data, error } = await requireClient().rpc("set_user_role", {
    target_email: email,
    new_role: newRole,
  });
  if (error) throw fail(error, "profiles.setRole");
  await audit("role.change", "profile", email, { role: newRole });
  return data;
}

export async function listAudit({ limit = 100 } = {}) {
  const { data, error } = await requireClient()
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw fail(error, "audit.list");
  return data || [];
}

export { hasSupabase };
