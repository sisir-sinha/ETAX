<script setup>
import { team } from "../stores/site";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import TeamCard from "../components/TeamCard.vue";
import TestimonialsSection from "../components/TestimonialsSection.vue";
import PartnersSection from "../components/PartnersSection.vue";
</script>

<template>
  <div>
    <PageHeader title="Our Team" crumb="Team" img="/images/bg-team.jpg" />

    <section class="section">
      <div class="container">
        <SectionHead
          eyebrow="Leadership"
          title="We Are A Great Family"
          text="Chartered accountants, income-tax practitioners and VAT specialists — click a profile to know more."
          center
        />
        <div class="grid-4">
          <TeamCard v-for="(m, i) in team" :key="m.name" :member="m" :index="i" />
        </div>
        <div class="cta-band" data-aos="fade-up">
          <div>
            <h3>You want to join us?</h3>
            <p>Articleship students and experienced tax executives — a dream job awaits you at ETAX.</p>
          </div>
          <RouterLink class="btn" to="/contact">
            Apply via Contact Page <i class="fa-solid fa-arrow-right"></i>
          </RouterLink>
        </div>
      </div>
    </section>

    <TestimonialsSection title="What Our Clients Say" />
    <PartnersSection />
  </div>
</template>
