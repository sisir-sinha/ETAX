<script setup>
import { ref, computed } from "vue";

/* Font Awesome picker. Users can search by name, click a glyph, or paste any
   FA class manually (e.g. "fa-solid fa-gavel"). Stored value is the full class. */

const props = defineProps({
  modelValue: { type: String, default: "" },
  label: { type: String, default: "Icon" },
});
const emit = defineEmits(["update:modelValue"]);

const search = ref("");
const open = ref(false);

const ICONS = [
  "fa-solid fa-gem", "fa-solid fa-lightbulb", "fa-solid fa-wallet", "fa-solid fa-headset",
  "fa-solid fa-file-invoice-dollar", "fa-solid fa-receipt", "fa-solid fa-shield-halved",
  "fa-solid fa-building", "fa-solid fa-calculator", "fa-solid fa-stamp", "fa-solid fa-scale-balanced",
  "fa-solid fa-chart-line", "fa-solid fa-chart-pie", "fa-solid fa-chart-column", "fa-solid fa-gavel",
  "fa-solid fa-briefcase", "fa-solid fa-handshake", "fa-solid fa-users", "fa-solid fa-user-tie",
  "fa-solid fa-phone-volume", "fa-solid fa-envelope", "fa-solid fa-location-dot", "fa-solid fa-clock",
  "fa-solid fa-calendar-days", "fa-solid fa-circle-check", "fa-solid fa-award", "fa-solid fa-trophy",
  "fa-solid fa-rocket", "fa-solid fa-bullseye", "fa-solid fa-flag", "fa-solid fa-star",
  "fa-solid fa-heart", "fa-solid fa-thumbs-up", "fa-solid fa-comment", "fa-solid fa-paper-plane",
  "fa-solid fa-lock", "fa-solid fa-key", "fa-solid fa-fingerprint", "fa-solid fa-user-shield",
  "fa-solid fa-database", "fa-solid fa-server", "fa-solid fa-cloud", "fa-solid fa-gear",
  "fa-solid fa-sliders", "fa-solid fa-list-check", "fa-solid fa-clipboard-check", "fa-solid fa-book",
  "fa-solid fa-graduation-cap", "fa-solid fa-globe", "fa-solid fa-map", "fa-solid fa-anchor",
  "fa-solid fa-mountain-city", "fa-solid fa-house", "fa-solid fa-newspaper", "fa-solid fa-blog",
  "fa-solid fa-image", "fa-solid fa-video", "fa-solid fa-download", "fa-solid fa-upload",
  "fa-solid fa-magnifying-glass", "fa-solid fa-bell", "fa-solid fa-bolt", "fa-solid fa-fire",
  "fa-solid fa-leaf", "fa-solid fa-seedling", "fa-solid fa-truck", "fa-solid fa-industry",
  "fa-solid fa-shop", "fa-solid fa-store", "fa-solid fa-money-bill-trend-up", "fa-solid fa-coins",
  "fa-solid fa-sack-dollar", "fa-solid fa-piggy-bank", "fa-solid fa-credit-card", "fa-solid fa-percent",
  "fa-solid fa-passport", "fa-solid fa-id-card", "fa-solid fa-signature", "fa-solid fa-pen-nib",
  "fa-solid fa-code", "fa-solid fa-terminal", "fa-solid fa-wrench", "fa-solid fa-screwdriver-wrench",
  "fa-solid fa-life-ring", "fa-solid fa-circle-question", "fa-solid fa-circle-info", "fa-solid fa-triangle-exclamation",
];

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return q ? ICONS.filter((i) => i.includes(q)) : ICONS;
});

function pick(cls) {
  emit("update:modelValue", cls);
  open.value = false;
}
</script>

<template>
  <div class="a-field" style="position: relative">
    <label>{{ label }}</label>
    <div style="display: flex; gap: 0.5rem">
      <span
        class="a-btn"
        style="width: 44px; padding: 0"
        :title="modelValue"
        @click="open = !open"
      >
        <i :class="modelValue || 'fa-solid fa-icons'"></i>
      </span>
      <input
        class="a-input"
        :value="modelValue"
        placeholder="fa-solid fa-gem"
        @input="emit('update:modelValue', $event.target.value)"
      />
    </div>

    <div v-if="open" class="a-card" style="position: absolute; z-index: 30; top: 100%; left: 0; right: 0; margin-top: 6px; padding: 0.6rem; max-height: 320px; overflow: auto">
      <input v-model="search" class="a-input" placeholder="Search icons…" style="margin-bottom: 0.5rem" />
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(38px, 1fr)); gap: 4px">
        <button
          v-for="ic in filtered"
          :key="ic"
          type="button"
          class="a-btn"
          style="padding: 0.45rem 0; justify-content: center"
          :title="ic"
          @click="pick(ic)"
        >
          <i :class="ic"></i>
        </button>
      </div>
      <p v-if="!filtered.length" class="a-muted a-small" style="padding: 0.5rem">No match — paste the class name above.</p>
    </div>
  </div>
</template>
