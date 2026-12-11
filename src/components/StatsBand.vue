<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import { stats } from "../stores/site";

const root = ref(null);
const shown = ref([]);
let observer;
let animated = false;

watch(stats, () => {
  shown.value = stats.map((s) => animated ? Number(s.value) || 0 : 0);
}, { deep: true, immediate: true });

onMounted(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    animated = true;
    shown.value = stats.map((s) => Number(s.value) || 0);
    return;
  }
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      animated = true;
      stats.forEach((s, i) => animate(i, Number(s.value) || 0));
    });
  }, { threshold: 0.45 });
  if (root.value) observer.observe(root.value);
});

onBeforeUnmount(() => observer?.disconnect());

function animate(i, end) {
  const start = performance.now();
  const duration = 1700;
  const tick = (time) => {
    const progress = Math.min(1, (time - start) / duration);
    shown.value[i] = Math.round(end * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const fmt = (n) => Number(n || 0).toLocaleString("en-US");
</script>

<template>
  <section ref="root" class="section stats-band" style="padding: 64px 0">
    <div class="container">
      <div class="stats-grid">
        <div v-for="(s, i) in stats" :key="s.label" class="stat" data-aos="zoom-in">
          <i :class="s.icon"></i>
          <div class="num">{{ fmt(shown[i]) }}{{ shown[i] === Number(s.value) ? s.suffix : "" }}</div>
          <p>{{ s.label }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
