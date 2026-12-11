<script setup>
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import { partners, site } from "../stores/site";

defineProps({ fromLeft: { type: Boolean, default: false } });
const modules = [Autoplay];
</script>

<template>
  <section class="section" style="padding: 52px 0 64px">
    <div class="container">
      <p style="text-align: center" class="eyebrow">{{ site.trustedTitle || 'Trusted by growing companies in Bangladesh' }}</p>
      <div style="margin-top: 2rem" :data-aos="fromLeft ? 'fade-right' : undefined">
        <Swiper
          class="partners-swiper"
          :modules="modules"
          :slides-per-view="2"
          :space-between="30"
          :loop="true"
          :speed="700"
          :autoplay="{ delay: 2200, disableOnInteraction: false }"
          :breakpoints="{ 640: { slidesPerView: 3 }, 1000: { slidesPerView: 5 } }"
        >
          <SwiperSlide v-for="(p, i) in partners" :key="i">
            <img :src="p" alt="Client logo" loading="lazy" />
          </SwiperSlide>
        </Swiper>
      </div>
    </div>
  </section>
</template>
