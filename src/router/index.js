import { createRouter, createWebHistory } from "vue-router";

/* History mode — clean URLs with no "#". Vercel rewrites every unknown
   path to index.html (see vercel.json), so refreshes and deep links work. */
const routes = [
  { path: "/", name: "home", component: () => import("../views/HomeView.vue") },
  { path: "/about", name: "about", component: () => import("../views/AboutView.vue") },
  { path: "/services", name: "services", component: () => import("../views/ServicesView.vue") },
  {
    path: "/service/:slug",
    name: "service",
    component: () => import("../views/ServiceDetailView.vue"),
  },
  { path: "/projects", name: "projects", component: () => import("../views/ProjectsView.vue") },
  {
    path: "/project/:slug",
    name: "project",
    component: () => import("../views/ProjectDetailView.vue"),
  },
  { path: "/blog", name: "blog", component: () => import("../views/BlogView.vue") },
  { path: "/post/:slug", name: "post", component: () => import("../views/PostView.vue") },
  { path: "/team", name: "team", component: () => import("../views/TeamView.vue") },
  { path: "/contact", name: "contact", component: () => import("../views/ContactView.vue") },
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("../views/NotFoundView.vue") },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: "auto" };
  },
});

const SUFFIX = " — ETAX";
const titles = {
  home: "ETAX — Tax, VAT & Financial Consulting in Bangladesh",
  about: "About Us" + SUFFIX,
  services: "Our Services" + SUFFIX,
  projects: "Case Studies" + SUFFIX,
  blog: "News & Insights" + SUFFIX,
  team: "Our Team" + SUFFIX,
  contact: "Contact Us" + SUFFIX,
  "not-found": "Page Not Found" + SUFFIX,
};

router.afterEach((to) => {
  document.title = titles[to.name] || "ETAX — Tax, VAT & Audit Consultants in Bangladesh";
});

export default router;
