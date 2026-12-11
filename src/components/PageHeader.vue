<script setup>
defineProps({
  title: { type: String, required: true },
  crumb: { type: String, default: "" },
  img: { type: String, default: "/images/bg-pheader.jpg" },
});
</script>

<template>
  <section class="page-header">
    <img class="bg" :src="img" alt="" />
    <div class="container" data-aos="fade-up">
      <h1>{{ title }}</h1>
      <nav class="breadcrumb">
        <RouterLink to="/">Home</RouterLink>
        <i class="fa-solid fa-angle-right"></i>
        <span class="cur">{{ crumb }}</span>
      </nav>
    </div>
  </section>
</template>
