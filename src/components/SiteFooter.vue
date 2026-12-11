<script setup>
import { ref } from "vue";
import { site, services } from "../stores/site";
import { saveLead } from "../lib/leads";
import { isEmail } from "../lib/utils";
import { showToast } from "../stores/ui";

const email = ref("");
const year = new Date().getFullYear();
const isExternal = (path) => /^https?:\/\//i.test(path || "");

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
          {{ site.footerAbout }}
        </p>
        <div class="footer-socials">
          <a v-if="site.facebook" :href="site.facebook" aria-label="Facebook" target="_blank" rel="noopener"><i class="fa-brands fa-facebook-f"></i></a>
          <a v-if="site.linkedin" :href="site.linkedin" aria-label="LinkedIn" target="_blank" rel="noopener"><i class="fa-brands fa-linkedin-in"></i></a>
          <a v-if="site.twitter" :href="site.twitter" aria-label="X (Twitter)" target="_blank" rel="noopener"><i class="fa-brands fa-x-twitter"></i></a>
          <a v-if="site.youtube" :href="site.youtube" aria-label="YouTube" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i></a>
        </div>
      </div>

      <div class="footer-col">
        <h4>{{ site.footerServicesTitle || 'Services' }}</h4>
        <ul>
          <li v-for="s in services" :key="s.slug">
            <RouterLink :to="`/service/${s.slug}`">{{ s.title }}</RouterLink>
          </li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>{{ site.footerCompanyTitle || 'Company' }}</h4>
        <ul>
          <li v-for="(link, i) in (site.footerCompanyLinks || []).filter((item) => item.enabled !== false)" :key="i">
            <a v-if="isExternal(link.path)" :href="link.path" target="_blank" rel="noopener">{{ link.label }}</a>
            <RouterLink v-else :to="link.path || '/'">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </div>

      <div class="footer-col footer-subscribe">
        <h4>{{ site.footerSubscribeTitle || 'Subscribe' }}</h4>
        <p>{{ site.footerSubscribeText }}</p>
        <form id="newsletterForm" novalidate @submit.prevent="subscribe">
          <input v-model="email" type="email" placeholder="Your email address" aria-label="Email address" />
          <button type="submit" aria-label="Subscribe"><i class="fa-solid fa-paper-plane"></i></button>
        </form>
        <ul class="footer-contact">
          <li><i class="fa-solid fa-location-dot"></i> {{ site.footerAddress || site.address }}</li>
          <li><i class="fa-solid fa-phone-volume"></i> {{ site.phone }}</li>
          <li><i class="fa-solid fa-envelope"></i> {{ site.email }}</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">
        <p>© {{ year }} {{ site.footerCopyright }}</p>
        <p class="footer-legal">
          <template v-for="(link, i) in (site.footerLegalLinks || []).filter((item) => item.enabled !== false)" :key="i">
            <span v-if="i"> · </span>
            <a v-if="isExternal(link.path)" :href="link.path" target="_blank" rel="noopener">{{ link.label }}</a>
            <RouterLink v-else :to="link.path || '/about'">{{ link.label }}</RouterLink>
          </template>
        </p>
      </div>
    </div>
  </footer>
</template>
