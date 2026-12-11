<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { useRoute } from "vue-router";
import { site, services } from "../stores/site";
import { ui, openQuote, toggleDrawer, toggleSearch } from "../stores/ui";

const route = useRoute();
const stuck = ref(false);
const drawerServiceOpen = ref(false);
const menuItems = computed(() => (Array.isArray(site.menuItems) ? site.menuItems : []).filter((item) => item.enabled !== false && item.label && item.path));
const isExternal = (path) => /^https?:\/\//i.test(path || "");

const nav = computed(() => {
  const p = route.path;
  if (p === "/about") return "about";
  if (p.startsWith("/service")) return "services";
  if (p.startsWith("/project")) return "projects";
  if (p.startsWith("/post")) return "blog";
  const m = { "/": "home", "/services": "services", "/projects": "projects", "/team": "team", "/blog": "blog", "/contact": "contact" };
  return m[p] || "";
});

let onScroll;
onMounted(() => {
  onScroll = () => {
    const y = window.scrollY;
    stuck.value = y > 150;
    document.body.style.paddingTop = y > 150 ? document.querySelector("#mainbar")?.offsetHeight + "px" : "";
    document.querySelector("#backToTop")?.classList.toggle("show", y > 500);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  document.body.style.paddingTop = "";
});

function go() {
  toggleDrawer(false);
  drawerServiceOpen.value = false;
}
</script>

<template>
  <header id="siteHeader">
    <div class="topbar">
      <div class="container topbar-inner">
        <ul class="topbar-info">
          <li><i class="fa-solid fa-location-dot"></i> {{ site.locationText || site.address }}</li>
          <li>
            <a :href="`mailto:${site.email}`"><i class="fa-solid fa-envelope"></i> {{ site.email }}</a>
          </li>
          <li class="hide-md"><i class="fa-regular fa-clock"></i> {{ site.hourNote }}</li>
        </ul>
        <div class="topbar-right">
          <a class="topbar-phone" :href="`tel:${site.phone}`">
            <i class="fa-solid fa-phone-volume"></i> {{ site.phone }}
          </a>
          <span class="topbar-sep"></span>
          <a v-if="site.facebook" :href="site.facebook" aria-label="Facebook" target="_blank" rel="noopener"><i class="fa-brands fa-facebook-f"></i></a>
          <a v-if="site.linkedin" :href="site.linkedin" aria-label="LinkedIn" target="_blank" rel="noopener"><i class="fa-brands fa-linkedin-in"></i></a>
          <a v-if="site.twitter" :href="site.twitter" aria-label="X (Twitter)" target="_blank" rel="noopener"><i class="fa-brands fa-x-twitter"></i></a>
          <a v-if="site.youtube" :href="site.youtube" aria-label="YouTube" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i></a>
        </div>
      </div>
    </div>

    <div id="mainbar" class="mainbar" :class="{ stuck }">
      <div class="container mainbar-inner">
        <RouterLink to="/" class="logo" aria-label="ETAX home">
          <span class="logo-mark"><i class="fa-solid fa-scale-balanced"></i></span>
          <span class="logo-text">E<em>TAX</em><small>TAX • VAT • AUDIT • ADVISORY</small></span>
        </RouterLink>

        <nav class="mainnav" aria-label="Main navigation">
          <ul>
            <li v-for="item in menuItems" :key="item.key || item.path" :class="{ 'has-dropdown': item.key === 'services' }">
              <template v-if="item.key === 'services'">
                <RouterLink :to="item.path" :class="{ active: nav === 'services' }">
                  {{ item.label }} <i class="fa-solid fa-angle-down"></i>
                </RouterLink>
                <ul class="dropdown">
                  <li v-for="service in services" :key="service.slug">
                    <RouterLink :to="`/service/${service.slug}`"><i :class="service.icon"></i> {{ service.title }}</RouterLink>
                  </li>
                </ul>
              </template>
              <a v-else-if="isExternal(item.path)" :href="item.path" target="_blank" rel="noopener">{{ item.label }}</a>
              <RouterLink v-else :to="item.path" :class="{ active: nav === item.key }">{{ item.label }}</RouterLink>
            </li>
          </ul>
        </nav>

        <div class="header-actions">
          <button class="icon-btn" aria-label="Open search" @click="toggleSearch(true)">
            <i class="fa-solid fa-magnifying-glass"></i>
          </button>
          <button class="btn btn-primary btn-quote" @click="openQuote()">
            <i class="fa-solid fa-file-invoice-dollar"></i> Get a Quote
          </button>
          <button
            class="icon-btn menu-toggle"
            aria-label="Open menu"
            :aria-expanded="ui.drawerOpen"
            @click="toggleDrawer(true)"
          >
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile drawer -->
    <div class="drawer-backdrop" :class="{ open: ui.drawerOpen }" @click="toggleDrawer(false)"></div>
    <aside class="mobile-drawer" :class="{ open: ui.drawerOpen }" :aria-hidden="!ui.drawerOpen">
      <div class="drawer-head">
        <RouterLink to="/" class="logo" @click="go">
          <span class="logo-mark"><i class="fa-solid fa-scale-balanced"></i></span>
          <span class="logo-text">E<em>TAX</em></span>
        </RouterLink>
        <button class="icon-btn" aria-label="Close menu" @click="toggleDrawer(false)">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <nav aria-label="Mobile navigation">
        <ul class="drawer-nav">
          <li v-for="item in menuItems" :key="item.key || item.path" class="drawer-accordion" :class="{ expanded: item.key === 'services' && drawerServiceOpen }">
            <template v-if="item.key === 'services'">
              <button class="drawer-acc-btn" :aria-expanded="drawerServiceOpen" @click="drawerServiceOpen = !drawerServiceOpen">
                {{ item.label }} <i class="fa-solid fa-plus"></i>
              </button>
              <ul class="drawer-sub">
                <li><RouterLink :to="item.path" @click="go">All {{ item.label }}</RouterLink></li>
                <li v-for="service in services" :key="service.slug">
                  <RouterLink :to="`/service/${service.slug}`" @click="go">{{ service.title }}</RouterLink>
                </li>
              </ul>
            </template>
            <a v-else-if="isExternal(item.path)" :href="item.path" target="_blank" rel="noopener" @click="go">{{ item.label }}</a>
            <RouterLink v-else :to="item.path" @click="go">{{ item.label }}</RouterLink>
          </li>
        </ul>
      </nav>
      <div class="drawer-foot">
        <a :href="`tel:${site.phone}`"><i class="fa-solid fa-phone-volume"></i> {{ site.phone }}</a>
        <a :href="`mailto:${site.email}`"><i class="fa-solid fa-envelope"></i> {{ site.email }}</a>
        <button class="btn btn-primary" @click="openQuote()">Get a Free Quote</button>
      </div>
    </aside>
  </header>
</template>
