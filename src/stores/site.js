import { reactive, ref, computed } from "vue";
import { supabase, hasSupabase } from "../lib/supabase";
import * as defaults from "../data/site";

/* ---------------------------------------------------------------------------
   Live site content.

   The public site renders from these reactive arrays, so anything edited in
   the dashboard appears on the next page load. They are hydrated from Supabase
   (`content` + `site_settings`). If the API is unreachable, empty, or the
   project has not been seeded yet, the build-time defaults in
   src/data/site.js are used — the site never breaks.

   These are intentionally `reactive([])` rather than computed refs so the
   existing components can import them by name and iterate in templates.
--------------------------------------------------------------------------- */

const clone = (v) => JSON.parse(JSON.stringify(v));

export const heroSlides = reactive(clone(defaults.heroSlides));
export const features = reactive(clone(defaults.features));
export const services = reactive(clone(defaults.services));
export const projects = reactive(clone(defaults.projects));
export const posts = reactive(clone(defaults.posts));
export const team = reactive(clone(defaults.team));

export const settings = reactive({ ...defaults.site });
export const stats = reactive(clone(defaults.stats));
export const testimonials = reactive(clone(defaults.testimonials));
export const steps = reactive(clone(defaults.steps));
export const offices = reactive(clone(defaults.offices));
export const partners = reactive(clone(defaults.partners));

export const loaded = ref(false);
export const loading = ref(false);
export const source = ref("defaults"); // 'supabase' | 'defaults'
export const lastLoadedAt = ref(null);

export const site = settings; // plain reactive object: usable as `site.phone` anywhere
export const showHomeSection = (key) => {
  const sections = settings.homeSections;
  if (!Array.isArray(sections)) return true;
  const section = sections.find((item) => item?.key === key);
  return section ? section.enabled !== false : true;
};
export const projectCategories = computed(() => [
  "All",
  ...new Set(projects.map((p) => p.cat).filter(Boolean)),
]);
export const postCategories = computed(() => [...new Set(posts.map((p) => p.cat))]);

/* Replace a reactive array's contents in place (keeps reactivity references). */
const replace = (target, items) => {
  if (!Array.isArray(items)) return;
  target.splice(0, target.length, ...clone(items));
};

const rowToItem = (row) => {
  const data = row.data || {};
  return { ...data };
};

export async function loadSiteContent({ force = false } = {}) {
  if (!hasSupabase) {
    loaded.value = true;
    return;
  }
  if (loading.value && !force) return;
  loading.value = true;

  try {
    const [contentRes, settingsRes] = await Promise.all([
      supabase
        .from("content")
        .select("collection,slug,title,data,sort_order,status")
        .eq("status", "published")
        .order("collection")
        .order("sort_order"),
      supabase.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    ]);

    if (contentRes.error) throw contentRes.error;

    // Site settings provide the fallback copy/rules; published All Content
    // entries override the corresponding section after settings are applied.
    if (settingsRes.data?.data) Object.assign(settings, settingsRes.data.data);

    const rows = contentRes.data || [];
    const grouped = {};
    for (const row of rows) (grouped[row.collection] ||= []).push(rowToItem(row));

    for (const key of Object.keys(grouped)) {
      const items = grouped[key];
      if (key === "homeIntro" || key === "taxCalculator") {
        // These are singleton-style settings edited through All Content.
        Object.assign(settings, items[0] || {});
      } else if (key === "partners") {
        replace(partners, items
          .map((client) => ({ ...client, image: client.image || client.clientImage || "" }))
          .filter((client) => client.name && client.image && client.description));
      } else if (["heroSlides", "features", "services", "projects", "posts", "team", "stats", "testimonials", "steps", "offices"].includes(key)) {
        // Preserve array order from sort_order.
        replace({ heroSlides, features, services, projects, posts, team, stats, testimonials, steps, offices }[key], items);
      }
    }

    // Public RLS returns only published rows. The marker is set by the CMS
    // migration so intentionally drafting every item leaves the collection
    // empty rather than silently resurrecting bundled defaults.
    const managed = new Set(Array.isArray(settings.managedCollections) ? settings.managedCollections : []);
    const arrayTargets = { heroSlides, features, services, projects, posts, team, stats, testimonials, steps, offices };
    for (const [key, target] of Object.entries(arrayTargets)) {
      if (managed.has(key) && !Object.hasOwn(grouped, key)) replace(target, []);
    }
    if (managed.has("partners") && !Object.hasOwn(grouped, "partners")) replace(partners, []);
    source.value = "supabase";

    lastLoadedAt.value = new Date();
  } catch (err) {
    // Never block rendering on the CMS being unreachable.
    console.warn("[etax] falling back to bundled content:", err.message);
    source.value = "defaults";
  } finally {
    loading.value = false;
    loaded.value = true;
  }
}

/* ---------------- Helpers used by views ---------------- */
export const findService = (slug) => services.find((s) => s.slug === slug);
export const findProject = (slug) => projects.find((p) => p.slug === slug);
export const findPost = (slug) => posts.find((p) => p.slug === slug);
