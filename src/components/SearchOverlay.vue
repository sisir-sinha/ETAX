<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useRouter } from "vue-router";
import { services, projects, posts, site } from "../stores/site";
import { ui, toggleSearch } from "../stores/ui";

const router = useRouter();
const q = ref("");
const input = ref(null);

const searchable = [
  ...services.map((s) => ({ type: "Service", icon: s.icon, title: s.title, sub: s.short, href: `/service/${s.slug}` })),
  ...projects.map((p) => ({ type: "Case Study", icon: "fa-solid fa-briefcase", title: p.title, sub: p.excerpt, href: `/project/${p.slug}` })),
  ...posts.map((p) => ({ type: "Article", icon: "fa-regular fa-newspaper", title: p.title, sub: p.excerpt, href: `/post/${p.slug}` })),
  { type: "Page", icon: "fa-solid fa-users", title: "Our Team", sub: "Meet the consultants behind ETAX", href: "/team" },
  { type: "Page", icon: "fa-solid fa-calculator", title: "Income Tax Calculator", sub: "Estimate your personal tax on the home page tool", href: "/" },
  { type: "Page", icon: "fa-solid fa-phone", title: "Contact Us", sub: site.address, href: "/contact" },
];

const hits = computed(() => {
  const term = q.value.trim().toLowerCase();
  if (!term) return searchable.slice(0, 5);
  return searchable
    .filter((x) => `${x.title} ${x.sub} ${x.type}`.toLowerCase().includes(term))
    .slice(0, 8);
});

watch(
  () => ui.searchOpen,
  (open) => {
    if (!open) return;
    q.value = "";
    nextTick(() => input.value?.focus());
  }
);

function go(hit) {
  toggleSearch(false);
  router.push(hit.href);
}
</script>

<template>
  <div
    class="search-overlay"
    :class="{ open: ui.searchOpen }"
    :aria-hidden="!ui.searchOpen"
    role="dialog"
    aria-modal="true"
    aria-label="Site search"
  >
    <button class="search-close" aria-label="Close search" @click="toggleSearch(false)">
      <i class="fa-solid fa-xmark"></i>
    </button>
    <div class="search-box">
      <label for="searchInput">Search services, case studies &amp; articles</label>
      <div class="search-field">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input
          id="searchInput"
          ref="input"
          v-model="q"
          type="text"
          placeholder="Try “VAT”, “tax return”, “RJSC”…"
          autocomplete="off"
          @keydown.esc="toggleSearch(false)"
        />
      </div>
      <div class="search-results">
        <a v-for="hit in hits" :key="hit.href + hit.title" class="search-hit" :href="hit.href" @click.prevent="go(hit)">
          <i :class="hit.icon"></i>
          <span><small>{{ hit.type }}</small>{{ hit.title }}</span>
        </a>
        <div v-if="!hits.length" class="search-empty">
          <i class="fa-solid fa-face-frown"></i> Nothing matched “{{ q }}”. Try “VAT”, “return” or “RJSC”.
        </div>
      </div>
    </div>
  </div>
</template>
