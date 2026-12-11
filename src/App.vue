<script setup>
import { onMounted, ref, watch, computed, nextTick } from "vue";
import { useRoute } from "vue-router";
import AOS from "aos";

import SiteHeader from "./components/SiteHeader.vue";
import SiteFooter from "./components/SiteFooter.vue";
import SearchOverlay from "./components/SearchOverlay.vue";
import QuoteModal from "./components/QuoteModal.vue";
import VideoModal from "./components/VideoModal.vue";
import TeamModal from "./components/TeamModal.vue";
import { ui, toggleSearch, toggleDrawer } from "./stores/ui";
import { trackPageView } from "./lib/public-api";
import { site } from "./stores/site";

const route = useRoute();
const preloaderDone = ref(false);
const backTop = ref(false);

/* The dashboard is its own chrome-less shell. */
const isAdmin = computed(() => route.path.startsWith("/dashboard"));

onMounted(() => {
  AOS.init({ duration: 750, once: true, offset: 60 });
  setTimeout(() => (preloaderDone.value = true), 450);
  window.addEventListener("load", () => (preloaderDone.value = true));
  window.addEventListener("scroll", () => (backTop.value = window.scrollY > 500), { passive: true });
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    toggleSearch(false);
    toggleDrawer(false);
    ui.quoteOpen = false;
    ui.videoOpen = false;
    ui.teamMember = null;
    document.body.style.overflow = "";
  });
});

watch(
  () => route.fullPath,
  async () => {
    if (!isAdmin.value) {
      window.scrollTo({ top: 0 });
      await nextTick();
      AOS.refreshHard?.();
      trackPageView(route.path);
    }
  },
  { immediate: false }
);

const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
</script>

<template>
  <template v-if="isAdmin">
    <RouterView />
  </template>

  <template v-else>
    <div id="preloader" :class="{ done: preloaderDone }" aria-hidden="true">
      <div class="preloader-inner">
        <div class="preloader-logo">E<span>TAX</span></div>
        <div class="preloader-bar"><span></span></div>
      </div>
    </div>

    <SearchOverlay />
    <SiteHeader />

    <main id="app" tabindex="-1">
      <RouterView :key="route.name" />
    </main>

    <SiteFooter v-if="site.footerVisible !== false" />

    <QuoteModal />
    <VideoModal />
    <TeamModal />

    <button id="backToTop" :class="{ show: backTop }" aria-label="Back to top" @click="toTop">
      <i class="fa-solid fa-arrow-up"></i>
    </button>
    <div id="toast" :class="{ show: ui.toast.visible }" role="status" aria-live="polite">
      <i :class="ui.toast.ok ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation'"></i>
      {{ ui.toast.msg }}
    </div>
  </template>
</template>
