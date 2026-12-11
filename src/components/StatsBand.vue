<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue";
import { stats } from "../stores/site";

const root = ref(null);
const shown = ref(stats.map(() => 0));
let observer;

onMounted(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    shown.value = stats.map((s) => s.value);
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        observer.unobserve(en.target);
        stats.forEach((s, i) => animate(i, s.value));
      });
    },
    { threshold: 0.45 }
  );
  observer.observe(root.value);
});

onBeforeUnmount(() => observer && observer.disconnect());

function animate(i, end) {
  const t0 = performance.now();
  const dur = 1700;
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    shown.value[i] = Math.round(end * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const fmt = (n) => n.toLocaleString("en-US");
</script>

<template>
  <section ref="root" class="section stats-band" style="padding: 64px 0">
    <div class="container">
      <div class="stats-grid">
        <div v-for="(s, i) in stats" :key="s.label" class="stat" data-aos="zoom-in">
          <i :class="s.icon"></i>
          <div class="num">{{ fmt(shown[i]) }}{{ shown[i] === s.value ? s.suffix : "" }}</div>
          <p>{{ s.label }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
