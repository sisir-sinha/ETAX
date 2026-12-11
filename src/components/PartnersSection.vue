<script setup>
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay } from "swiper/modules";
import "swiper/css";

import { partners, site } from "../stores/site";

defineProps({ fromLeft: { type: Boolean, default: false } });
const modules = [Autoplay];
</script>

<template>
  <section class="section client-trust-section" style="padding: 52px 0 64px">
    <div class="container">
      <p class="eyebrow client-trust-heading">{{ site.trustedTitle || 'Trusted by growing companies in Bangladesh' }}</p>
      <div class="client-trust-track" :data-aos="fromLeft ? 'fade-right' : undefined">
        <Swiper
          class="partners-swiper"
          :modules="modules"
          :slides-per-view="1.08"
          :space-between="16"
          :loop="partners.length > 3"
          :speed="700"
          :autoplay="partners.length > 1 ? { delay: 3200, disableOnInteraction: false } : false"
          :breakpoints="{ 640: { slidesPerView: 2, spaceBetween: 20 }, 1000: { slidesPerView: 3, spaceBetween: 24 } }"
        >
          <SwiperSlide v-for="(client, i) in partners" :key="client.slug || client.name || i">
            <article class="client-card">
              <img :src="client.image" :alt="client.name" loading="lazy" />
              <div class="client-card-copy">
                <h3>{{ client.name }}</h3>
                <p v-if="client.role" class="client-card-role">{{ client.role }}</p>
                <p class="client-card-description">{{ client.description }}</p>
              </div>
            </article>
          </SwiperSlide>
        </Swiper>
      </div>
    </div>
  </section>
</template>
