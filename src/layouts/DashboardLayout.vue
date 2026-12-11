<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { state as auth, isAdmin, role, signOut } from "../stores/auth";
import { supabase } from "../lib/supabase";
import { notify } from "../components/admin/ui";
import Toasts from "../components/admin/Toasts.vue";
import ConfirmDialog from "../components/admin/ConfirmDialog.vue";

const route = useRoute();
const router = useRouter();

const drawerOpen = ref(false);
const theme = ref(localStorage.getItem("etax_admin_theme") || "light");
const pendingComments = ref(0);
const newLeads = ref(0);
const signingOut = ref(false);
const setupNeeded = ref(false);
const setupChecking = ref(true);

const title = computed(() => route.meta.title || "Dashboard");
const initials = computed(() => {
  const n = auth.profile?.full_name || auth.user?.email || "?";
  return n
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
});

const nav = computed(() => [
  { group: "Monitor", items: [
    { to: "/dashboard", label: "Overview", icon: "fa-solid fa-gauge-high", exact: true },
    { to: "/dashboard/analytics", label: "Analytics", icon: "fa-solid fa-chart-line" },
    { to: "/dashboard/reports", label: "Reports", icon: "fa-solid fa-file-lines" },
  ]},
  { group: "Content", items: [
    { to: "/dashboard/content", label: "All content", icon: "fa-solid fa-layer-group" },
    { to: "/dashboard/media", label: "Media library", icon: "fa-regular fa-images" },
    { to: "/dashboard/settings", label: "Site settings", icon: "fa-solid fa-sliders" },
  ]},
  { group: "Enquiries", items: [
    { to: "/dashboard/leads", label: "Leads", icon: "fa-solid fa-inbox", badge: newLeads.value },
    { to: "/dashboard/comments", label: "Comments", icon: "fa-regular fa-comments", badge: pendingComments.value },
  ]},
  { group: "System", items: [
    { to: "/dashboard/audit", label: "Activity log", icon: "fa-solid fa-clipboard-list" },
    ...(isAdmin.value ? [{ to: "/dashboard/team", label: "Team & access", icon: "fa-solid fa-user-shield" }] : []),
  ]},
]);

function applyTheme(value) {
  document.documentElement.setAttribute("data-theme", value);
  document.querySelector(".adm")?.setAttribute("data-theme", value);
  localStorage.setItem("etax_admin_theme", value);
}
function toggleTheme() {
  theme.value = theme.value === "dark" ? "light" : "dark";
  applyTheme(theme.value);
}

async function refreshBadges() {
  if (!supabase) return;
  const [c, l] = await Promise.all([
    supabase.from("comments").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  pendingComments.value = c.count || 0;
  newLeads.value = l.count || 0;
}

/* Detect a database that has not had supabase/setup-all.sql applied yet, so the
   dashboard can explain the one-time setup instead of showing empty screens. */
async function checkSetup() {
  if (!supabase) {
    setupChecking.value = false;
    return;
  }
  try {
    const { error } = await supabase.from("profiles").select("id", { head: true, count: "exact" }).limit(1);
    setupNeeded.value = Boolean(
      error && /does not exist|schema cache|relation .* not found|undefined table/i.test(error.message || "")
    );
  } catch {
    setupNeeded.value = false;
  } finally {
    setupChecking.value = false;
  }
}

async function logout() {
  signingOut.value = true;
  await signOut();
  notify("Signed out securely.", "info");
  router.replace({ name: "admin-login" });
}

onMounted(() => {
  applyTheme(theme.value);
  refreshBadges();
  checkSetup();
});
onBeforeUnmount(() => document.documentElement.removeAttribute("data-theme"));
watch(() => route.fullPath, () => (drawerOpen.value = false));
</script>

<template>
  <div class="adm" :data-theme="theme">
    <div class="adm-shell">
      <aside class="adm-sidebar" :class="{ open: drawerOpen }">
        <a href="/dashboard" class="adm-brand">
          <span class="mark"><i class="fa-solid fa-scale-balanced"></i></span>
          <span>
            <strong>ETAX Admin</strong>
            <span>Content studio</span>
          </span>
        </a>

        <nav class="adm-nav" aria-label="Dashboard navigation">
          <template v-for="section in nav" :key="section.group">
            <p class="grp">{{ section.group }}</p>
            <RouterLink
              v-for="item in section.items"
              :key="item.to"
              :to="item.to"
              :class="{ 'router-link-active': item.exact ? route.path === item.to : undefined }"
            >
              <i :class="item.icon"></i>
              <span>{{ item.label }}</span>
              <span v-if="item.badge" class="badge-count">{{ item.badge }}</span>
            </RouterLink>
          </template>
        </nav>

        <div class="adm-userbox">
          <span class="adm-avatar">{{ initials }}</span>
          <div class="who">
            <b>{{ auth.profile?.full_name || auth.user?.email }}</b>
            <small><i class="fa-solid fa-shield-halved"></i> {{ role }}</small>
          </div>
          <button title="Sign out" :disabled="signingOut" @click="logout">
            <i class="fa-solid fa-arrow-right-from-bracket"></i>
          </button>
        </div>
      </aside>

      <div class="adm-scrim" :class="{ open: drawerOpen }" @click="drawerOpen = false"></div>

      <div class="adm-main">
        <header class="adm-topbar">
          <button class="icon-btn adm-menu-toggle" aria-label="Open menu" @click="drawerOpen = true">
            <i class="fa-solid fa-bars"></i>
          </button>
          <span class="title">{{ title }}</span>
          <span class="spacer"></span>
          <a class="a-btn sm" href="/" target="_blank" rel="noopener">
            <i class="fa-solid fa-arrow-up-right-from-square"></i>
            <span class="site-label">View site</span>
          </a>
          <button class="icon-btn" :title="theme === 'dark' ? 'Switch to light' : 'Switch to dark'" @click="toggleTheme">
            <i :class="theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
          </button>
          <span class="adm-avatar" :title="auth.user?.email">{{ initials }}</span>
        </header>

        <div class="adm-content">
          <div v-if="setupNeeded" class="a-alert warn" style="margin-bottom: 1rem">
            <i class="fa-solid fa-database"></i>
            <div>
              <strong>Database setup needed.</strong>
              The CMS tables are not in this Supabase project yet. Open the Supabase
              <em>SQL editor</em> and run <code>supabase/setup-all.sql</code> from the
              repository once — it creates the tables, security policies and the
              starting content. Full steps are in <code>supabase/README.md</code>.
            </div>
          </div>
          <RouterView v-slot="{ Component }">
            <component :is="Component" @refresh-badges="refreshBadges" />
          </RouterView>
        </div>
      </div>
    </div>

    <Toasts />
    <ConfirmDialog />
  </div>
</template>
