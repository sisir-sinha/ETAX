<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from "vue";
import { useRoute } from "vue-router";
import { site, services } from "../stores/site";
import { ui, openQuote, toggleDrawer, toggleSearch } from "../stores/ui";

const route = useRoute();
const stuck = ref(false);
const drawerServiceOpen = ref(false);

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
          <li><i class="fa-solid fa-location-dot"></i> DOHS Baridhara, Dhaka 1212, Bangladesh</li>
          <li>
            <a :href="`mailto:${site.email}`"><i class="fa-solid fa-envelope"></i> {{ site.email }}</a>
          </li>
          <li class="hide-md"><i class="fa-regular fa-clock"></i> Sat – Thu: 9.00 am – 6.00 pm</li>
        </ul>
        <div class="topbar-right">
          <a class="topbar-phone" href="tel:+8801711123456">
            <i class="fa-solid fa-phone-volume"></i> {{ site.phone }}
          </a>
          <span class="topbar-sep"></span>
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
          <a href="#" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
          <a href="#" aria-label="X (Twitter)"><i class="fa-brands fa-x-twitter"></i></a>
          <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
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
            <li><RouterLink to="/" :class="{ active: nav === 'home' }">Home</RouterLink></li>
            <li><RouterLink to="/about" :class="{ active: nav === 'about' }">About Us</RouterLink></li>
            <li class="has-dropdown">
              <RouterLink to="/services" :class="{ active: nav === 'services' }">
                Services <i class="fa-solid fa-angle-down"></i>
              </RouterLink>
              <ul class="dropdown">
                <li v-for="s in services" :key="s.slug">
                  <RouterLink :to="`/service/${s.slug}`"><i :class="s.icon"></i> {{ s.title }}</RouterLink>
                </li>
              </ul>
            </li>
            <li><RouterLink to="/projects" :class="{ active: nav === 'projects' }">Case Studies</RouterLink></li>
            <li><RouterLink to="/team" :class="{ active: nav === 'team' }">Our Team</RouterLink></li>
            <li><RouterLink to="/blog" :class="{ active: nav === 'blog' }">News</RouterLink></li>
            <li><RouterLink to="/contact" :class="{ active: nav === 'contact' }">Contact</RouterLink></li>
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
          <li><RouterLink to="/" @click="go">Home</RouterLink></li>
          <li><RouterLink to="/about" @click="go">About Us</RouterLink></li>
          <li class="drawer-accordion" :class="{ expanded: drawerServiceOpen }">
            <button
              class="drawer-acc-btn"
              :aria-expanded="drawerServiceOpen"
              @click="drawerServiceOpen = !drawerServiceOpen"
            >
              Services <i class="fa-solid fa-plus"></i>
            </button>
            <ul class="drawer-sub">
              <li><RouterLink to="/services" @click="go">All Services</RouterLink></li>
              <li v-for="s in services" :key="s.slug">
                <RouterLink :to="`/service/${s.slug}`" @click="go">{{ s.title }}</RouterLink>
              </li>
            </ul>
          </li>
          <li><RouterLink to="/projects" @click="go">Case Studies</RouterLink></li>
          <li><RouterLink to="/team" @click="go">Our Team</RouterLink></li>
          <li><RouterLink to="/blog" @click="go">News</RouterLink></li>
          <li><RouterLink to="/contact" @click="go">Contact</RouterLink></li>
        </ul>
      </nav>
      <div class="drawer-foot">
        <a href="tel:+8801711123456"><i class="fa-solid fa-phone-volume"></i> {{ site.phone }}</a>
        <a :href="`mailto:${site.email}`"><i class="fa-solid fa-envelope"></i> {{ site.email }}</a>
        <button class="btn btn-primary" @click="openQuote()">Get a Free Quote</button>
      </div>
    </aside>
  </header>
</template>
