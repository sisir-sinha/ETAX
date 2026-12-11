<script setup>
import { team } from "../stores/site";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import TeamCard from "../components/TeamCard.vue";
import StatsBand from "../components/StatsBand.vue";
import CallbackForm from "../components/CallbackForm.vue";

const pillars = [
  [
    "fa-solid fa-bullseye",
    "Our Mission",
    "To make tax, VAT and corporate compliance so predictable that Bangladeshi entrepreneurs never lose sleep — or a bank loan — over paperwork.",
  ],
  [
    "fa-solid fa-gem",
    "Our Values",
    "Accuracy before speed. Candour before comfort. And a simple rule: we never file anything we would not defend in a hearing ourselves.",
  ],
  [
    "fa-solid fa-flag",
    "Our Motto",
    "“File right. Pay right. Sleep well.” Three short sentences printed above every desk in our DOHS Baridhara office.",
  ],
];
</script>

<template>
  <div>
    <PageHeader title="About Us" crumb="About Us" img="/images/bg-about.jpg" />

    <section class="section">
      <div class="container">
        <div class="two-col">
          <div data-aos="fade-right">
            <span class="eyebrow">We are ETAX</span>
            <h2 style="font-size: clamp(1.7rem, 3vw, 2.4rem); margin: 0.6rem 0 0.9rem">
              A Dhaka Firm, Built For Bangladeshi Business
            </h2>
            <p>
              ETAX began in 2001 as a two-person tax practice in Motijheel. Twenty-five years later
              we are a 32-member team of chartered accountants, income-tax practitioners, VAT
              consultants and company-law specialists serving more than 1,250 clients — from
              single-outlet restaurants to export-oriented RMG groups and foreign-funded startups.
            </p>
            <p style="margin-top: 0.8rem">
              Our difference is boring, and that is the point: documented processes, senior review
              on every filing, and a compliance calendar that has not missed a statutory deadline
              since 2016.
            </p>
            <ul class="check-list">
              <li><i class="fa-solid fa-circle-check"></i> Partner firms registered with ICAB; ITPs enrolled with NBR</li>
              <li><i class="fa-solid fa-circle-check"></i> Panel auditors accepted by all major scheduled banks</li>
              <li><i class="fa-solid fa-circle-check"></i> Associate network in Chattogram, Khulna, Rajshahi &amp; Sylhet</li>
            </ul>
            <RouterLink class="btn btn-primary" to="/team">Meet Our Team</RouterLink>
          </div>
          <div class="about-media" data-aos="fade-left">
            <img class="main-img" src="/images/about3.jpg" alt="ETAX office" />
            <img class="second-img" src="/images/whyus.jpg" alt="Why choose ETAX" />
            <div class="exp-badge"><strong>2001</strong><span>ESTABLISHED<br />IN Motijheel</span></div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-ice">
      <div class="container">
        <SectionHead eyebrow="Our Mission, Values and Motto" title="What Drives Every Filing" center />
        <div class="grid-3">
          <div
            v-for="([icon, title, text], i) in pillars"
            :key="title"
            class="feature-card"
            data-aos="fade-up"
            :data-aos-delay="i * 90"
          >
            <span class="fic"><i :class="icon"></i></span>
            <h4>{{ title }}</h4>
            <p>{{ text }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <SectionHead eyebrow="Partner achievements & statistics" title="Our 25 Years Of Operation" center />
      </div>
    </section>

    <StatsBand />

    <section class="section">
      <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: end; gap: 1rem; flex-wrap: wrap">
          <SectionHead
            eyebrow="Leadership"
            title="Our Team Of Leading Experts"
            text="Click any member to read their profile."
          />
          <RouterLink class="btn btn-navy" to="/team" style="margin-bottom: 48px">Full Team</RouterLink>
        </div>
        <div class="grid-4">
          <TeamCard v-for="(m, i) in team.slice(0, 4)" :key="m.name" :member="m" :index="i" />
        </div>
      </div>
    </section>

    <CallbackForm />
  </div>
</template>
