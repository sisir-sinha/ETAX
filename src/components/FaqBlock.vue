<script setup>
import { ref } from "vue";

defineProps({
  items: { type: Array, required: true }, // [[question, answer], ...]
});

const openIndex = ref(-1);
const toggle = (i) => (openIndex.value = openIndex.value === i ? -1 : i);
</script>

<template>
  <div>
    <div v-for="([q, a], i) in items" :key="q" class="faq-item" :class="{ open: openIndex === i }">
      <button class="faq-q" :aria-expanded="openIndex === i" @click="toggle(i)">
        {{ q }}<i class="fa-solid fa-plus"></i>
      </button>
      <div class="faq-a"><p>{{ a }}</p></div>
    </div>
  </div>
</template>
