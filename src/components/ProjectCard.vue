<script setup>
import { columnAos } from "../lib/utils";

const props = defineProps({
  project: { type: Object, required: true },
  index: { type: Number, default: 0 },
  pattern: { type: String, default: "" },
});

const aos = props.pattern === "columns" ? columnAos(props.index) : "fade-up";
const delay = (props.index % 3) * 90;
</script>

<template>
  <RouterLink
    class="project-card"
    :to="`/project/${project.slug}`"
    :data-cat="project.cat"
    :data-aos="aos"
    :data-aos-delay="delay"
    :aria-label="project.title"
  >
    <img :src="project.img" :alt="project.title" loading="lazy" />
    <div class="project-overlay">
      <span class="cat">{{ project.cat }} · {{ project.place }}</span>
      <h4>{{ project.title }}</h4>
      <p>{{ project.excerpt }}</p>
    </div>
  </RouterLink>
</template>
