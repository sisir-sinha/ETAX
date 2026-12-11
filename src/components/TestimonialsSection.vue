<script setup>
import { ref, onMounted, nextTick } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

import { testimonials } from "../stores/site";
import SectionHead from "./SectionHead.vue";

defineProps({
  title: { type: String, default: "What Our Clients Say?" },
  fromRight: { type: Boolean, default: false },
});

const modules = [Autoplay, Pagination];
const swiper = ref(null);

onMounted(() => {
  // Layout (fonts, images) can settle a frame later — recalculate once.
  nextTick(() => swiper.value?.update());
});
</script>

<template>
  <section class="section">
    <div class="container">
      <SectionHead
        eyebrow="Testimonials"
        :title="title"
        text="Real words from factory owners, founders, doctors and NGOs who trust ETAX with their compliance."
        center
      />
      <div :data-aos="fromRight ? 'fade-left' : undefined">
        <Swiper
          ref="swiper"
          class="testi-swiper"
          :modules="modules"
          :slides-per-view="1"
          :space-between="24"
          :loop="true"
          :autoplay="{ delay: 5200, disableOnInteraction: false }"
          :pagination="{ clickable: true }"
          :breakpoints="{ 720: { slidesPerView: 2 }, 1080: { slidesPerView: 3 } }"
        >
          <SwiperSlide v-for="t in testimonials" :key="t.name">
            <div class="testi-card">
              <img class="stars" src="/images/stars.png" alt="5 star rating" />
              <i class="fa-solid fa-quote-left quote"></i>
              <p>{{ t.text }}</p>
              <div class="testi-person">
                <img :src="t.img" :alt="t.name" />
                <div>
                  <strong>{{ t.name }}</strong>
                  <span>{{ t.role }}</span>
                </div>
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
      </div>
    </div>
  </section>
</template>
