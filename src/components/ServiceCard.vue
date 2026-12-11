<script setup>
import { columnAos } from "../lib/utils";

const props = defineProps({
  service: { type: Object, required: true },
  index: { type: Number, default: 0 },
  pattern: { type: String, default: "" },
});

const aos = props.pattern === "columns" ? columnAos(props.index) : "fade-up";
const delay = (props.index % 3) * 90;
</script>

<template>
  <article class="service-card" :data-aos="aos" :data-aos-delay="delay">
    <div class="service-media">
      <img :src="service.img" :alt="service.title" loading="lazy" />
      <span class="service-icon"><i :class="service.icon"></i></span>
    </div>
    <div class="service-body">
      <h4>
        <RouterLink :to="`/service/${service.slug}`">{{ service.title }}</RouterLink>
      </h4>
      <p>{{ service.short }}</p>
      <div class="service-foot">
        <span class="service-price"><small>STARTING FROM</small>{{ service.price }}</span>
        <RouterLink class="link-arrow" :to="`/service/${service.slug}`">
          Read More <i class="fa-solid fa-arrow-right"></i>
        </RouterLink>
      </div>
    </div>
  </article>
</template>
