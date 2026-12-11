<script setup>
import { computed, ref } from "vue";

/* Dependency-free, responsive SVG chart.
   mode: "bar" | "line" | "grouped" (two series). */
const props = defineProps({
  data: { type: Array, default: () => [] }, // [{ label, values: [n] }]
  labels: { type: Array, default: () => [] }, // series names
  mode: { type: String, default: "grouped" },
  height: { type: Number, default: 230 },
  format: { type: Function, default: (v) => v },
});

const W = 760;
const PAD = { top: 16, right: 12, bottom: 26, left: 40 };
const hover = ref(-1);

const max = computed(() => {
  const vals = props.data.flatMap((d) => d.values);
  return Math.max(1, ...vals) * 1.15;
});

const plotW = W - PAD.left - PAD.right;
const plotH = computed(() => props.height - PAD.top - PAD.bottom);
const step = computed(() => (props.data.length ? plotW / props.data.length : plotW));

const y = (v) => PAD.top + plotH.value - (v / max.value) * plotH.value;
const ticks = computed(() => {
  const n = 4;
  return Array.from({ length: n + 1 }, (_, i) => (max.value / n) * i);
});

function barPath(i, s) {
  const series = props.data[0].values.length;
  const groupW = Math.max(4, step.value * 0.66);
  const bw = groupW / series;
  const x = PAD.left + i * step.value + (step.value - groupW) / 2 + s * bw;
  const top = y(props.data[i].values[s]);
  const h = Math.max(1, PAD.top + plotH.value - top);
  return { x, y: top, w: Math.max(2, bw - 2), h };
}

function linePath(s) {
  return props.data
    .map((d, i) => {
      const x = PAD.left + i * step.value + step.value / 2;
      return `${i ? "L" : "M"}${x.toFixed(1)},${y(d.values[s]).toFixed(1)}`;
    })
    .join(" ");
}

function areaPath(s) {
  if (!props.data.length) return "";
  return (
    linePath(s) +
    ` L${(PAD.left + plotW).toFixed(1)},${(PAD.top + plotH.value).toFixed(1)}` +
    ` L${PAD.left},${(PAD.top + plotH.value).toFixed(1)} Z`
  );
}

const labelEvery = computed(() => Math.ceil(props.data.length / 8));
const COLORS = ["var(--a-primary)", "var(--a-navy)"];
</script>

<template>
  <div>
    <svg
      class="a-chart"
      :viewBox="`0 0 ${W} ${height}`"
      role="img"
      :aria-label="`Chart: ${labels.join(' and ')}`"
      @mouseleave="hover = -1"
    >
      <!-- grid + y axis -->
      <g>
        <line
          v-for="(t, i) in ticks"
          :key="'g' + i"
          class="grid-line"
          :x1="PAD.left"
          :x2="W - PAD.right"
          :y1="y(t)"
          :y2="y(t)"
        />
        <text v-for="(t, i) in ticks" :key="'yl' + i" :x="PAD.left - 8" :y="y(t) + 3" text-anchor="end">
          {{ format(Math.round(t)) }}
        </text>
      </g>

      <!-- bars -->
      <template v-if="mode !== 'line'">
        <template v-for="(d, i) in data" :key="'b' + i">
          <rect
            v-for="(v, s) in d.values"
            :key="s"
            :x="barPath(i, s).x"
            :y="barPath(i, s).y"
            :width="barPath(i, s).w"
            :height="barPath(i, s).h"
            :class="s === 0 ? 'a-bar' : 'a-bar alt'"
            :opacity="hover === -1 || hover === i ? 1 : 0.45"
          />
        </template>
      </template>

      <!-- line + area -->
      <template v-else>
        <path :d="areaPath(0)" class="a-area" />
        <path :d="linePath(0)" class="a-line" />
        <path v-if="data[0]?.values.length > 1" :d="linePath(1)" class="a-line" style="stroke: var(--a-navy)" />
      </template>

      <!-- hover hit areas -->
      <rect
        v-for="(d, i) in data"
        :key="'h' + i"
        :x="PAD.left + i * step"
        :y="PAD.top"
        :width="step"
        :height="plotH"
        fill="transparent"
        @mouseenter="hover = i"
      />

      <!-- x labels -->
      <template v-for="(d, i) in data" :key="'x' + i">
        <text
          v-if="i % labelEvery === 0"
          :x="PAD.left + i * step + step / 2"
          :y="height - 8"
          text-anchor="middle"
        >
          {{ d.label }}
        </text>
      </template>
    </svg>

    <div v-if="hover > -1 && data[hover]" class="a-legend" style="margin-top: 0.2rem">
      <b style="color: var(--a-text)">{{ data[hover].label }}</b>
      <span v-for="(v, s) in data[hover].values" :key="s">
        <i :style="{ background: COLORS[s % 2] }"></i>{{ labels[s] || "series " + (s + 1) }}:
        <b>{{ format(v) }}</b>
      </span>
    </div>
    <div v-else class="a-legend">
      <span v-for="(l, s) in labels" :key="l"><i :style="{ background: COLORS[s % 2] }"></i>{{ l }}</span>
    </div>
  </div>
</template>
