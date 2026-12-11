<script setup>
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { services, site } from "../stores/site";
import { openQuote } from "../stores/ui";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import ServiceCard from "../components/ServiceCard.vue";
import FaqBlock from "../components/FaqBlock.vue";
import NotFoundBlock from "../components/NotFoundBlock.vue";

const route = useRoute();
const service = computed(() => services.find((s) => s.slug === route.params.slug));
const others = computed(() => services.filter((s) => s.slug !== route.params.slug).slice(0, 3));

const barEls = [];
let observer;
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.style.width = en.target.dataset.bar + "%";
        observer.unobserve(en.target);
      }),
    { threshold: 0.5 }
  );
  barEls.forEach((el) => el && observer.observe(el));
});
</script>

<template>
  <div v-if="service">
    <PageHeader :title="service.title" crumb="Service Detail" img="/images/banner.jpg" />

    <section class="section">
      <div class="container">
        <div class="detail-grid">
          <aside class="sidebar">
            <div class="side-card">
              <h4>All Services</h4>
              <div class="side-links">
                <RouterLink
                  v-for="s in services"
                  :key="s.slug"
                  :to="`/service/${s.slug}`"
                  :class="{ active: s.slug === service.slug }"
                >
                  {{ s.title }}<i class="fa-solid fa-angle-right"></i>
                </RouterLink>
              </div>
            </div>
            <div class="help-box">
              <h4>How Can We Help?</h4>
              <p>
                Talk to a {{ service.title.split(" ")[0].toLowerCase() }} specialist today — the
                first consultation is free.
              </p>
              <div class="hotline">
                <i class="fa-solid fa-phone-volume"></i>
                <div><small>Hotline</small><strong>{{ site.phone }}</strong></div>
              </div>
              <button
                class="btn btn-primary btn-block"
                style="margin-top: 1rem"
                @click="openQuote(service.title)"
              >
                Get This Service
              </button>
            </div>
            <div class="side-card">
              <h4>At a Glance</h4>
              <table class="meta-table">
                <tbody>
                  <tr><td>Starting fee</td><td>{{ service.price }}</td></tr>
                  <tr><td>Turnaround</td><td>Quoted per engagement</td></tr>
                  <tr><td>Coverage</td><td>All over Bangladesh</td></tr>
                </tbody>
              </table>
            </div>
          </aside>

          <div class="detail-main">
            <img class="hero-img" :src="service.img" :alt="service.title" />
            <h2>{{ service.title }}</h2>
            <p>
              {{ service.short }} Our approach is deliberately process-driven: a documented
              checklist, preparation by a dedicated executive, review by a senior consultant, and
              filing with proof delivered to your inbox the same day.
            </p>
            <h2 style="font-size: 1.35rem">Our Specific Work</h2>
            <ul class="check-list" style="grid-template-columns: 1fr 1fr; display: grid">
              <li v-for="d in service.deliverables" :key="d">
                <i class="fa-solid fa-circle-check"></i> {{ d }}
              </li>
            </ul>
            <div class="two-col" style="gap: 2rem; margin-top: 1.6rem; align-items: start">
              <div>
                <h3 style="margin-bottom: 1.1rem; font-size: 1.2rem">How We Perform</h3>
                <div v-for="([label, val], i) in service.bars" :key="label" class="bar-row">
                  <div class="bar-head"><span>{{ label }}</span><span>{{ val }}%</span></div>
                  <div class="bar-track">
                    <div
                      :ref="(el) => (barEls[i] = el)"
                      class="bar-fill"
                      :data-bar="val"
                    ></div>
                  </div>
                </div>
              </div>
              <img
                src="/images/chart-service.png"
                alt="Service performance chart"
                style="width: 100%; border-radius: 12px"
              />
            </div>
            <h2 style="font-size: 1.35rem">Frequently Asked Questions</h2>
            <FaqBlock :items="service.faq" />
          </div>
        </div>
      </div>
    </section>

    <section class="section section-ice">
      <div class="container">
        <SectionHead eyebrow="Keep exploring" title="Related Services" center />
        <div class="grid-3">
          <ServiceCard v-for="(s, i) in others" :key="s.slug" :service="s" :index="i" />
        </div>
      </div>
    </section>
  </div>
  <div v-else><NotFoundBlock /></div>
</template>
