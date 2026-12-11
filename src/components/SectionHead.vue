<script setup>
defineProps({
  eyebrow: { type: String, default: "" },
  title: { type: String, default: "" },
  text: { type: String, default: "" },
  center: { type: Boolean, default: false },
});
</script>

<template>
  <div class="section-head" :class="{ center }" data-aos="fade-up">
    <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
  </div>
</template>
