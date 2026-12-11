<script setup>
import { ref, computed } from "vue";
import { projects, projectCategories } from "../stores/site";
import { openQuote } from "../stores/ui";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import ProjectCard from "../components/ProjectCard.vue";

const active = ref("All");
const visible = computed(() =>
  active.value === "All" ? projects : projects.filter((p) => p.cat === active.value)
);
</script>

<template>
  <div>
    <PageHeader title="Case Studies" crumb="Case Studies" img="/images/bg-home2.jpg" />

    <section class="section">
      <div class="container">
        <SectionHead
          eyebrow="We are the leaders"
          title="Recent Engagements"
          :text="`${projects.length} engagements across tax, VAT, audit and advisory — filter by practice area. Client names are generalised for confidentiality — references available on request.`"
          center
        />
        <div class="filter-bar" style="justify-content: center">
          <button
            v-for="c in projectCategories"
            :key="c"
            class="filter-btn"
            :class="{ active: active === c }"
            @click="active = c"
          >
            {{ c }}
          </button>
        </div>
        <div class="grid-3">
          <ProjectCard v-for="(p, i) in visible" :key="p.slug" :project="p" :index="i" />
        </div>
        <div class="cta-band" data-aos="fade-up">
          <div>
            <h3>Your case could be next</h3>
            <p>Free first consultation. Fixed-fee quote in writing.</p>
          </div>
          <button class="btn" @click="openQuote()">
            Start a Conversation <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
