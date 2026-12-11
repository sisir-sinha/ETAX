/* Dashboard routes — lazy-loaded so the public bundle never pays for them. */

const admin = () => import("../layouts/DashboardLayout.vue");

export default [
  {
    path: "/dashboard/login",
    name: "admin-login",
    component: () => import("../views/admin/LoginView.vue"),
    meta: { title: "Sign in — ETAX Admin", publicAdmin: true },
  },
  {
    path: "/dashboard/reset",
    name: "admin-reset",
    component: () => import("../views/admin/ResetPasswordView.vue"),
    meta: { title: "Reset password — ETAX Admin", publicAdmin: true },
  },
  {
    path: "/dashboard",
    component: admin,
    meta: { requiresAuth: true },
    children: [
      {
        path: "",
        name: "admin-overview",
        component: () => import("../views/admin/OverviewView.vue"),
        meta: { title: "Overview" },
      },
      {
        path: "analytics",
        name: "admin-analytics",
        component: () => import("../views/admin/AnalyticsView.vue"),
        meta: { title: "Analytics" },
      },
      {
        path: "content",
        name: "admin-content-home",
        component: () => import("../views/admin/ContentHomeView.vue"),
        meta: { title: "Content" },
      },
      {
        path: "content/:collection",
        name: "admin-content",
        component: () => import("../views/admin/CollectionView.vue"),
        meta: { title: "Content collection" },
      },
      {
        path: "media",
        name: "admin-media",
        component: () => import("../views/admin/MediaView.vue"),
        meta: { title: "Media library" },
      },
      {
        path: "leads",
        name: "admin-leads",
        component: () => import("../views/admin/LeadsView.vue"),
        meta: { title: "Leads & enquiries" },
      },
      {
        path: "comments",
        name: "admin-comments",
        component: () => import("../views/admin/CommentsView.vue"),
        meta: { title: "Comments" },
      },
      {
        path: "reports",
        name: "admin-reports",
        component: () => import("../views/admin/ReportsView.vue"),
        meta: { title: "Reports" },
      },
      {
        path: "settings",
        name: "admin-settings",
        component: () => import("../views/admin/SettingsView.vue"),
        meta: { title: "Site settings" },
      },
      {
        path: "team",
        name: "admin-team",
        component: () => import("../views/admin/TeamAccessView.vue"),
        meta: { title: "Team & access", adminOnly: true },
      },
      {
        path: "audit",
        name: "admin-audit",
        component: () => import("../views/admin/AuditView.vue"),
        meta: { title: "Activity log" },
      },
    ],
  },
];
