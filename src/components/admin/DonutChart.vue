<script setup>
import { computed } from "vue";

const props = defineProps({
  items: { type: Array, default: () => [] }, // [{ label, value }]
  size: { type: Number, default: 150 },
});

const COLORS = ["#f26522", "#00387a", "#2f9e7e", "#b26a00", "#7c4dff", "#c62828", "#0e8bbd"];

const total = computed(() => props.items.reduce((s, i) => s + i.value, 0) || 1);
const R = 54;
const C = 2 * Math.PI * R;

const arcs = computed(() => {
  let offset = 0;
  return props.items.map((item, i) => {
    const frac = item.value / total.value;
    const arc = {
      ...item,
      color: COLORS[i % COLORS.length],
      dash: `${(frac * C).toFixed(2)} ${(C - frac * C).toFixed(2)}`,
      offset: (-offset * C).toFixed(2),
      pct: Math.round(frac * 100),
    };
    offset += frac;
    return arc;
  });
});
</script>

<template>
  <div style="display: flex; gap: 1rem; align-items: center; flex-wrap: wrap">
    <svg :width="size" :height="size" viewBox="0 0 140 140" role="img" aria-label="Distribution chart">
      <circle cx="70" cy="70" :r="R" fill="none" stroke="var(--a-line)" stroke-width="16" />
      <circle
        v-for="a in arcs"
        :key="a.label"
        cx="70"
        cy="70"
        :r="R"
        fill="none"
        :stroke="a.color"
        stroke-width="16"
        :stroke-dasharray="a.dash"
        :stroke-dashoffset="a.offset"
        transform="rotate(-90 70 70)"
        stroke-linecap="butt"
      >
        <title>{{ a.label }}: {{ a.value }} ({{ a.pct }}%)</title>
      </circle>
      <text x="70" y="66" text-anchor="middle" style="font-size: 19px; font-weight: 800; fill: var(--a-text)">
        {{ total }}
      </text>
      <text x="70" y="82" text-anchor="middle" style="font-size: 9px; letter-spacing: 0.08em">TOTAL</text>
    </svg>

    <ul class="a-donut-legend" style="flex: 1; min-width: 130px">
      <li v-for="a in arcs" :key="'l' + a.label">
        <span class="sw" :style="{ background: a.color }"></span>
        <span style="text-transform: capitalize">{{ a.label }}</span>
        <span class="v">{{ a.value }} · {{ a.pct }}%</span>
      </li>
      <li v-if="!arcs.length" class="a-muted">No data yet</li>
    </ul>
  </div>
</template>
