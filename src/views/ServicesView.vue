<script setup>
import { services } from "../stores/site";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import ServiceCard from "../components/ServiceCard.vue";
import FaqBlock from "../components/FaqBlock.vue";
import CallbackForm from "../components/CallbackForm.vue";

const faqs = [
  ["Do you charge for the first consultation?", "No. The first meeting — at our Dhaka office, by phone or on Zoom — is always free, and you receive a written fixed-fee quote afterwards."],
  ["Can everything be done remotely?", "Yes. Most clients send documents by email or WhatsApp; originals are only needed for certain RJSC and bank matters, which we collect by courier."],
  ["What happens if NBR sends a notice later?", "If the notice relates to a return we filed, representation at the first hearing is included in your fee. Appeals are quoted separately and transparently."],
  ["Do you work with very small businesses?", "Absolutely — around 60% of our retainer clients have fewer than 15 employees. Retainers start at ৳5,000 per month."],
];
</script>

<template>
  <div>
    <PageHeader title="Our Services" crumb="Services" img="/images/banner.jpg" />

    <section class="section">
      <div class="container">
        <SectionHead
          eyebrow="What we bring to you"
          title="Tax, VAT & Advisory Services"
          text="Transparent starting prices, fixed-fee quotes after one free consultation."
          center
        />
        <div class="grid-3">
          <ServiceCard v-for="(s, i) in services" :key="s.slug" :service="s" :index="i" />
        </div>
      </div>
    </section>

    <section class="section section-ice">
      <div class="container">
        <div class="two-col">
          <div data-aos="fade-right">
            <span class="eyebrow">Common questions</span>
            <h2 style="font-size: clamp(1.6rem, 3vw, 2.2rem); margin: 0.6rem 0 1.2rem">
              Before You Appoint Us
            </h2>
            <FaqBlock :items="faqs" />
          </div>
          <div data-aos="fade-left">
            <img
              src="/images/service8.jpg"
              alt="Consultation"
              style="border-radius: var(--radius); box-shadow: var(--shadow); aspect-ratio: 4/3.4; object-fit: cover; width: 100%"
            />
          </div>
        </div>
      </div>
    </section>

    <CallbackForm />
  </div>
</template>
