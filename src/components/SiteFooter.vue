<script setup>
import { ref } from "vue";
import { site, services } from "../stores/site";
import { saveLead } from "../lib/leads";
import { isEmail } from "../lib/utils";
import { showToast } from "../stores/ui";

const email = ref("");
const year = new Date().getFullYear();

async function subscribe() {
  if (!isEmail(email.value)) {
    showToast("Please enter a valid email to subscribe.", false);
    return;
  }
  const res = await saveLead("subscriber", { email: email.value });
  if (!res.ok) {
    showToast(res.errors?._ || "Could not subscribe right now.", false);
    return;
  }
  showToast("Subscribed! Tax deadlines will now find you before NBR does.");
  email.value = "";
}
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-grid">
      <div class="footer-about">
        <RouterLink to="/" class="logo logo-light">
          <span class="logo-mark"><i class="fa-solid fa-scale-balanced"></i></span>
          <span class="logo-text">E<em>TAX</em><small>TAX • VAT • AUDIT • ADVISORY</small></span>
        </RouterLink>
        <p>
          Dhaka Based firm of chartered accountants, income-tax practitioners and VAT consultants —
          helping Bangladeshi businesses file right, pay right and grow with confidence since 2001.
        </p>
        <div class="footer-socials">
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
          <a href="#" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
          <a href="#" aria-label="X (Twitter)"><i class="fa-brands fa-x-twitter"></i></a>
          <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
        </div>
      </div>

      <div class="footer-col">
        <h4>Services</h4>
        <ul>
          <li v-for="s in services" :key="s.slug">
            <RouterLink :to="`/service/${s.slug}`">{{ s.title }}</RouterLink>
          </li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Company</h4>
        <ul>
          <li><RouterLink to="/about">About Us</RouterLink></li>
          <li><RouterLink to="/team">Our Team</RouterLink></li>
          <li><RouterLink to="/projects">Case Studies</RouterLink></li>
          <li><RouterLink to="/blog">Latest News</RouterLink></li>
          <li><RouterLink to="/contact">Contact Us</RouterLink></li>
          <li><RouterLink to="/contact">Request a Call Back</RouterLink></li>
        </ul>
      </div>

      <div class="footer-col footer-subscribe">
        <h4>Subscribe</h4>
        <p>NBR circulars, tax deadlines and finance tips — once a month, no spam.</p>
        <form id="newsletterForm" novalidate @submit.prevent="subscribe">
          <input v-model="email" type="email" placeholder="Your email address" aria-label="Email address" />
          <button type="submit" aria-label="Subscribe"><i class="fa-solid fa-paper-plane"></i></button>
        </form>
        <ul class="footer-contact">
          <li><i class="fa-solid fa-location-dot"></i> House 12, Road 5, DOHS Baridhara, Dhaka 1212</li>
          <li><i class="fa-solid fa-phone-volume"></i> {{ site.phone }}</li>
          <li><i class="fa-solid fa-envelope"></i> {{ site.email }}</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">
        <p>© {{ year }} ETAX Consultants Ltd. All rights reserved.</p>
        <p class="footer-legal">
          <RouterLink to="/about">Privacy Policy</RouterLink> ·
          <RouterLink to="/about">Terms of Service</RouterLink>
        </p>
      </div>
    </div>
  </footer>
</template>
