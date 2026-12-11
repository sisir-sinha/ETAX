<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { Swiper, SwiperSlide } from "swiper/vue";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

import { heroSlides, features, services, projects, steps, posts, stats, projectCategories, site, showHomeSection, testimonials, partners } from "../stores/site";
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
  const title = slide?.title || "";
  const highlight = slide?.highlight || "";
  if (!highlight || !title.includes(highlight)) return { before: title, after: "", highlight: "" };
  const [before, ...rest] = title.split(highlight);
  return { before, after: rest.join(highlight), highlight };
}
</script>

<template>
  <div>
    <!-- Hero (Swiper fade + autoplay, replaces Revolution Slider) -->
    <section v-if="showHomeSection('hero') && heroSlides.length" ref="heroEl" class="hero">
      <Swiper
        ref="heroSwiper"
        class="hero-swiper"
        :modules="modules"
        :loop="heroSlides.length > 1"
        :speed="850"
        :effect="'fade'"
        :fade-effect="{ crossFade: true }"
        :autoplay="site.heroAutoplay ? { delay: Math.max(2, Number(site.heroInterval) || 6) * 1000, disableOnInteraction: false } : false"
        :pagination="{ el: '.hero-swiper .swiper-pagination', clickable: true }"
        :navigation="{ nextEl: '.hero-next', prevEl: '.hero-prev' }"
      >
        <SwiperSlide v-for="s in heroSlides" :key="s.title" class="hero-slide">
          <div class="hero-bg"><img :src="s.img" alt="" /></div>
          <div class="hero-content">
            <div class="hero-copy">
              <span class="eyebrow">{{ s.eyebrow }}</span>
              <h1>{{ parts(s).before }}<span v-if="parts(s).highlight">{{ parts(s).highlight }}</span>{{ parts(s).after }}</h1>
              <p>{{ s.text }}</p>
              <div class="hero-cta">
                <button class="btn btn-primary" @click="openQuote()">
                  {{ s.ctaText || "Get Quote" }} <i class="fa-solid fa-arrow-right"></i>
                </button>
                <a v-if="s.secondaryText" class="btn btn-outline" :href="s.secondaryPath || '/services'">{{ s.secondaryText }}</a>
              </div>
            </div>
            <div v-if="s.person" class="hero-person"><img :src="s.person" alt="ETAX consultant" /></div>
          </div>
        </SwiperSlide>
        <div v-if="heroSlides.length > 1" class="swiper-pagination"></div>
      </Swiper>
      <div v-if="heroSlides.length > 1 && site.heroShowControls !== false" class="hero-nav">
        <button class="hero-prev" aria-label="Previous slide"><i class="fa-solid fa-arrow-left"></i></button>
        <button class="hero-next" aria-label="Next slide"><i class="fa-solid fa-arrow-right"></i></button>
      </div>
    </section>

    <!-- Feature strip -->
    <section v-if="showHomeSection('features') && features.length" class="features">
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
    <section v-if="showHomeSection('whatWeDo')" class="section">
      <div class="container">
        <div class="two-col">
          <div class="about-media" data-aos="fade-right">
            <img class="main-img" :src="site.whatDoImage || '/images/about1.jpg'" alt="ETAX consultants at work" />
            <img class="second-img" :src="site.whatDoImageSecondary || '/images/about2.jpg'" alt="Client meeting" />
            <div class="exp-badge"><strong>{{ site.whatDoExperience || '25+' }}</strong><span>{{ site.whatDoExperienceLabel || 'YEARS OF EXPERIENCE' }}</span></div>
            <button class="play-btn" aria-label="Watch: how to file e-Return" @click="openVideo">
              <i class="fa-solid fa-play"></i>
            </button>
          </div>
          <div data-aos="fade-left">
            <span class="eyebrow">{{ site.whatDoEyebrow }}</span>
            <h2 style="font-size: clamp(1.7rem, 3vw, 2.4rem); margin: 0.6rem 0 0.9rem">{{ site.whatDoTitle }}</h2>
            <p>
              <strong style="color: var(--navy)">“{{ site.whatDoMotto }}”</strong> {{ site.whatDoText }}
            </p>
            <ul class="check-list">
              <li v-for="(point, i) in site.whatDoPoints || []" :key="i"><i class="fa-solid fa-circle-check"></i> {{ point }}</li>
            </ul>
            <div class="ceo-row">
              <a class="btn btn-primary" :href="site.whatDoButtonPath || '/about'">
                {{ site.whatDoButton || 'About Us' }} <i class="fa-solid fa-arrow-right"></i>
              </a>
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
    <section v-if="showHomeSection('services') && services.length" class="section section-ice">
      <div class="container">
        <SectionHead
          :eyebrow="site.servicesEyebrow"
          :title="site.servicesTitle"
          :text="site.servicesText"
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

    <StatsBand v-if="showHomeSection('stats') && stats.length" />

    <!-- Case studies with filter -->
    <section v-if="showHomeSection('projects') && projects.length" class="section">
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
    <section v-if="showHomeSection('steps') && steps.length" class="section section-ice">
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

    <TaxCalculator v-if="showHomeSection('calculator')" />
    <TestimonialsSection v-if="showHomeSection('testimonials') && testimonials.length" from-right />
    <CallbackForm v-if="showHomeSection('callback')" from-sides />

    <!-- Latest news -->
    <section v-if="showHomeSection('news') && posts.length" class="section" style="padding-top: 0">
      <div class="container">
        <SectionHead
          :eyebrow="site.newsEyebrow"
          :title="site.newsTitle"
          :text="site.newsText"
          center
        />
        <div class="grid-3">
          <PostCard v-for="(p, i) in posts.slice(0, Math.max(1, Number(site.newsCount) || 3))" :key="p.slug" :post="p" :index="i" pattern="columns" />
        </div>
        <div style="text-align: center; margin-top: 2.2rem">
          <RouterLink class="btn btn-navy" to="/blog">
            View All Articles <i class="fa-solid fa-arrow-right"></i>
          </RouterLink>
        </div>
      </div>
    </section>

    <PartnersSection v-if="showHomeSection('partners') && partners.length" from-left />
  </div>
</template>
