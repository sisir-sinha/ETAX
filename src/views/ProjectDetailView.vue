<script setup>
import { computed, onMounted, nextTick, ref } from "vue";
import { useRoute } from "vue-router";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { projects, testimonials, site } from "../stores/site";
import { openQuote } from "../stores/ui";
import PageHeader from "../components/PageHeader.vue";
import NotFoundBlock from "../components/NotFoundBlock.vue";

const route = useRoute();
const modules = [Autoplay, Navigation, Pagination];
const gallery = ref(null);

const idx = computed(() => projects.findIndex((p) => p.slug === route.params.slug));
const project = computed(() => projects[idx.value]);
const prev = computed(() => projects[(idx.value + projects.length - 1) % projects.length]);
const next = computed(() => projects[(idx.value + 1) % projects.length]);
const testimonial = computed(() => testimonials[idx.value % testimonials.length]);

onMounted(() => nextTick(() => gallery.value?.update()));
</script>

<template>
  <div v-if="project">
    <PageHeader :title="project.title" crumb="Case Study Detail" img="/images/bg-home2.jpg" />

    <section class="section">
      <div class="container">
        <div class="detail-grid">
          <aside class="sidebar">
            <div class="side-card">
              <h4>Project Information</h4>
              <table class="meta-table">
                <tbody>
                  <tr><td>Client</td><td>{{ project.client }}</td></tr>
                  <tr><td>Sector</td><td>{{ project.sector }}</td></tr>
                  <tr><td>Practice</td><td>{{ project.cat }}</td></tr>
                  <tr><td>Completed</td><td>{{ project.date }}</td></tr>
                  <tr><td>Location</td><td>{{ project.place }}, Bangladesh</td></tr>
                </tbody>
              </table>
            </div>
            <div class="help-box">
              <h4>Facing a similar issue?</h4>
              <p>Our {{ project.cat }} team can review your position free of charge.</p>
              <div class="hotline">
                <i class="fa-solid fa-phone-volume"></i>
                <div><small>Hotline</small><strong>{{ site.phone }}</strong></div>
              </div>
              <button class="btn btn-primary btn-block" style="margin-top: 1rem" @click="openQuote()">
                Book Free Review
              </button>
            </div>
          </aside>

          <div class="detail-main">
            <Swiper
              ref="gallery"
              class="gallery-swiper"
              :modules="modules"
              :loop="true"
              :speed="600"
              :autoplay="{ delay: 4500 }"
              :pagination="{ clickable: true }"
              :navigation="true"
            >
              <SwiperSlide v-for="(g, i) in project.gallery" :key="i">
                <img :src="g" :alt="project.title" />
              </SwiperSlide>
            </Swiper>

            <h2>{{ project.title }}</h2>
            <div class="result-grid">
              <div v-for="([label, val], i) in project.result" :key="i" class="result-box">
                <strong>{{ val }}</strong><span>{{ label }}</span>
              </div>
            </div>

            <h2 style="font-size: 1.35rem">Description Of The Project</h2>
            <p>
              {{ project.excerpt }} The engagement began with a two-week diagnostic: we reviewed
              three years of filings, registers and correspondence, then presented the client with a
              written action plan separating quick wins from structural fixes.
            </p>
            <p>
              Execution followed our standard discipline — a named engagement manager, weekly status
              notes in plain language, and every submission logged against a compliance calendar.
              Where government hearings were required, our consultants appeared with complete paper
              books, which materially shortened proceedings.
            </p>
            <p>
              The client now runs on a monthly retainer with ETAX, and the systems put in place
              during this project — registers, checklists and review steps — continue to produce
              clean filings quarter after quarter.
            </p>

            <h2 style="font-size: 1.35rem">What Our Client Says?</h2>
            <div class="testi-card">
              <img class="stars" src="/images/stars.png" alt="5 stars" />
              <p>“{{ testimonial.text }}”</p>
              <div class="testi-person">
                <img :src="testimonial.img" :alt="testimonial.name" />
                <div><strong>{{ testimonial.name }}</strong><span>{{ testimonial.role }}</span></div>
              </div>
            </div>

            <div class="prev-next">
              <RouterLink class="pn-card" :to="`/project/${prev.slug}`">
                <small><i class="fa-solid fa-arrow-left"></i> Previous case</small>
                <strong>{{ prev.title }}</strong>
              </RouterLink>
              <RouterLink class="pn-card right" :to="`/project/${next.slug}`">
                <small>Next case <i class="fa-solid fa-arrow-right"></i></small>
                <strong>{{ next.title }}</strong>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
  <div v-else><NotFoundBlock /></div>
</template>
