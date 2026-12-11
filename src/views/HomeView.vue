<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { heroSlides, features, services, projects, steps, posts, projectCategories } from "../stores/site";
import { columnAos } from "../lib/utils";
import { openQuote, openVideo } from "../stores/ui";
import SectionHead from "../components/SectionHead.vue";
import ServiceCard from "../components/ServiceCard.vue";
import ProjectCard from "../components/ProjectCard.vue";
import PostCard from "../components/PostCard.vue";
import StatsBand from "../components/StatsBand.vue";
import TestimonialsSection from "../components/TestimonialsSection.vue";
import PartnersSection from "../components/PartnersSection.vue";
import CallbackForm from "../components/CallbackForm.vue";
import TaxCalculator from "../components/TaxCalculator.vue";

const modules = [Autoplay, EffectFade, Navigation, Pagination];
const heroSwiper = ref(null);
const heroEl = ref(null);
const activeFilter = ref("All");

const visibleProjects = computed(() =>
  activeFilter.value === "All" ? projects.slice(0, 6) : projects.filter((p) => p.cat === activeFilter.value)
);

onMounted(() => nextTick(() => heroSwiper.value?.update()));

/* Split the hero title so the keyword can be highlighted in orange. */
function parts(slide) {
  const [before, after] = slide.title.split(slide.highlight);
  return { before, after };
}
</script>

<template>
  <div>
    <!-- Hero (Swiper fade + autoplay, replaces Revolution Slider) -->
    <section ref="heroEl" class="hero">
      <Swiper
        ref="heroSwiper"
        class="hero-swiper"
        :modules="modules"
        :loop="true"
        :speed="850"
        :effect="'fade'"
        :fade-effect="{ crossFade: true }"
        :autoplay="{ delay: 6000, disableOnInteraction: false }"
        :pagination="{ el: '.hero-swiper .swiper-pagination', clickable: true }"
        :navigation="{ nextEl: '.hero-next', prevEl: '.hero-prev' }"
      >
        <SwiperSlide v-for="s in heroSlides" :key="s.title" class="hero-slide">
          <div class="hero-bg"><img :src="s.img" alt="" /></div>
          <div class="hero-content">
            <div class="hero-copy">
              <span class="eyebrow">{{ s.eyebrow }}</span>
              <h1>{{ parts(s).before }}<span>{{ s.highlight }}</span>{{ parts(s).after }}</h1>
              <p>{{ s.text }}</p>
              <div class="hero-cta">
                <button class="btn btn-primary" @click="openQuote()">
                  Get Quote <i class="fa-solid fa-arrow-right"></i>
                </button>
                <RouterLink class="btn btn-outline" to="/services">Our Services</RouterLink>
              </div>
            </div>
            <div class="hero-person"><img :src="s.person" alt="ETAX consultant" /></div>
          </div>
        </SwiperSlide>
        <div class="swiper-pagination"></div>
      </Swiper>
      <div class="hero-nav">
        <button class="hero-prev" aria-label="Previous slide"><i class="fa-solid fa-arrow-left"></i></button>
        <button class="hero-next" aria-label="Next slide"><i class="fa-solid fa-arrow-right"></i></button>
      </div>
    </section>

    <!-- Feature strip -->
    <section class="features">
      <div class="container">
        <div class="features-grid">
          <div
            v-for="(f, i) in features"
            :key="f.title"
            class="feature-card"
            :data-aos="columnAos(i, 4)"
            :data-aos-delay="(i % 4) * 90"
          >
            <span class="fic"><i :class="f.icon"></i></span>
            <h4>{{ f.title }}</h4>
            <p>{{ f.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Mission / about -->
    <section class="section">
      <div class="container">
        <div class="two-col">
          <div class="about-media" data-aos="fade-right">
            <img class="main-img" src="/images/about1.jpg" alt="ETAX consultants at work" />
            <img class="second-img" src="/images/about2.jpg" alt="Client meeting" />
            <div class="exp-badge"><strong>25+</strong><span>YEARS OF<br />EXPERIENCE</span></div>
            <button class="play-btn" aria-label="Watch: how to file e-Return" @click="openVideo">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <div data-aos="fade-left">
            <span class="eyebrow">What do we do?</span>
            <h2 style="font-size: clamp(1.7rem, 3vw, 2.4rem); margin: 0.6rem 0 0.9rem">
              Our Mission, Values<br />and Motto
            </h2>
            <p>
              <strong style="color: var(--navy)">“File right. Pay right. Sleep well.”</strong> Since
              2001, ETAX has stood between Bangladeshi businesses and the anxiety of tax, VAT and
              audit season. Our chartered accountants and income-tax practitioners translate NBR
              circulars into plain decisions — so a notice from the tax office becomes a routine
              letter, not a crisis.
            </p>
            <ul class="check-list">
              <li><i class="fa-solid fa-circle-check"></i> Every return reviewed by a senior before filing</li>
              <li><i class="fa-solid fa-circle-check"></i> Fixed-fee retainers — no surprise bills</li>
              <li><i class="fa-solid fa-circle-check"></i> One compliance calendar for TIN, VAT, RJSC &amp; licences</li>
              <li><i class="fa-solid fa-circle-check"></i> Bangla-first explanations, English reporting for HQ</li>
            </ul>
            <div class="ceo-row">
              <RouterLink class="btn btn-primary" to="/about">
                About Us <i class="fa-solid fa-arrow-right"></i>
              </RouterLink>
              <img src="/images/sign-dark.png" alt="Managing Partner signature" />
              <div class="ceo-meta">
                <strong>Md. Rahimul Islam, FCA</strong>
                <span>Managing Partner, ETAX</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services -->
    <section class="section section-ice">
      <div class="container">
        <SectionHead
          eyebrow="Our Services"
          title="What We Bring To You"
          text="Six practices, one promise: your compliance handled end-to-end by named professionals."
          center
        />
        <div class="grid-3">
          <ServiceCard
            v-for="(s, i) in services"
            :key="s.slug"
            :service="s"
            :index="i"
            pattern="columns"
          />
        </div>
      </div>
    </section>

    <StatsBand />

    <!-- Case studies with filter -->
    <section class="section">
      <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: end; gap: 1rem; flex-wrap: wrap">
          <SectionHead
            eyebrow="Case Studies"
            title="We Are The Leaders"
            text="A few recent engagements — filter by practice area."
          />
          <RouterLink class="btn btn-navy" to="/projects" style="margin-bottom: 48px">
            All Case Studies
          </RouterLink>
        </div>
        <div class="filter-bar">
          <button
            v-for="c in projectCategories"
            :key="c"
            class="filter-btn"
            :class="{ active: activeFilter === c }"
            @click="activeFilter = c"
          >
            {{ c }}
          </button>
        </div>
        <div class="grid-3">
          <ProjectCard
            v-for="(p, i) in visibleProjects"
            :key="p.slug"
            :project="p"
            :index="i"
            pattern="columns"
          />
        </div>
      </div>
    </section>

    <!-- How we work -->
    <section class="section section-ice">
      <div class="container">
        <SectionHead eyebrow="How It Works" title="How We Work With Clients" center />
        <div class="grid-3">
          <article
            v-for="(s, i) in steps"
            :key="s.no"
            class="step-card"
            :data-aos="columnAos(i)"
            :data-aos-delay="(i % 3) * 100"
          >
            <img :src="s.img" :alt="s.title" loading="lazy" />
            <div class="step-body">
              <span class="step-no">{{ s.no }}</span>
              <h4>{{ s.title }}</h4>
              <p>{{ s.text }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <TaxCalculator />
    <TestimonialsSection from-right />
    <CallbackForm from-sides />

    <!-- Latest news -->
    <section class="section" style="padding-top: 0">
      <div class="container">
        <SectionHead
          eyebrow="Latest News"
          title="Our Latest News"
          text="NBR updates and practical guides, written by the consultants who file for you."
          center
        />
        <div class="grid-3">
          <PostCard v-for="(p, i) in posts.slice(0, 3)" :key="p.slug" :post="p" :index="i" pattern="columns" />
        </div>
        <div style="text-align: center; margin-top: 2.2rem">
          <RouterLink class="btn btn-navy" to="/blog">
            View All Articles <i class="fa-solid fa-arrow-right"></i>
          </RouterLink>
        </div>
      </div>
    </section>

    <PartnersSection from-left />
  </div>
</template>
