import { createRouter, createWebHistory } from "vue-router";
import dashboardRoutes from "./dashboard";
import { initAuth, state as auth } from "../stores/auth";
import { loadSiteContent } from "../stores/site";

/* History mode — clean URLs with no "#". Vercel rewrites every unknown
   path to index.html (see vercel.json), so refreshes and deep links work. */
const routes = [
  { path: "/", name: "home", component: () => import("../views/HomeView.vue") },
  { path: "/about", name: "about", component: () => import("../views/AboutView.vue") },
  { path: "/services", name: "services", component: () => import("../views/ServicesView.vue") },
  { path: "/service/:slug", name: "service", component: () => import("../views/ServiceDetailView.vue") },
  { path: "/projects", name: "projects", component: () => import("../views/ProjectsView.vue") },
  { path: "/project/:slug", name: "project", component: () => import("../views/ProjectDetailView.vue") },
  { path: "/blog", name: "blog", component: () => import("../views/BlogView.vue") },
  { path: "/post/:slug", name: "post", component: () => import("../views/PostView.vue") },
  { path: "/team", name: "team", component: () => import("../views/TeamView.vue") },
  { path: "/contact", name: "contact", component: () => import("../views/ContactView.vue") },
  ...dashboardRoutes,
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundView.vue") },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, saved) {
    if (saved) return saved;
    if (to.path.startsWith("/dashboard")) return { top: 0 };
    return { top: 0, behavior: "auto" };
  },
});

const PUBLIC_TITLES = {
  home: "ETAX — Tax, VAT & Financial Consulting in Bangladesh",
  about: "About Us — ETAX",
  services: "Our Services — ETAX",
  projects: "Case Studies — ETAX",
  blog: "News & Insights — ETAX",
  team: "Our Team — ETAX",
  contact: "Contact Us — ETAX",
  "not-found": "Page Not Found — ETAX",
};

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth) {
    if (!auth.ready) await initAuth();
    if (!auth.user) {
      return { name: "admin-login", query: { next: to.fullPath } };
    }
    if (to.meta.adminOnly && auth.profile?.role !== "admin") {
      return { name: "admin-overview" };
    }
  }
  return true;
});

router.afterEach((to) => {
  if (to.meta.title && to.path.startsWith("/dashboard")) {
    document.title = `${to.meta.title} — ETAX Admin`;
    return;
  }
  document.title = PUBLIC_TITLES[to.name] || "ETAX — Tax, VAT & Audit Consultants in Bangladesh";
});

/* Hydrate live content once per session (dashboard edits show up here). */
let contentPromise = null;
export function ensureContent() {
  if (!contentPromise) contentPromise = loadSiteContent();
  return contentPromise;
}

export { ensureContent as hydrateSite };

export default router;
