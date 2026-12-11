<script setup>
import { reactive, ref } from "vue";
import { offices, services } from "../stores/site";
import { saveLead } from "../lib/leads";
import { isEmail, isPhone } from "../lib/utils";
import { showToast } from "../stores/ui";
import PageHeader from "../components/PageHeader.vue";
import SectionHead from "../components/SectionHead.vue";
import FaqBlock from "../components/FaqBlock.vue";

const form = reactive({
  name: "",
  phone: "",
  email: "",
  subject: services[0].title,
  message: "",
});
const errors = reactive({ name: false, phone: false, email: false, message: false });
const note = ref({ text: "", ok: false });
const sending = ref(false);

async function submit() {
  errors.name = !form.name.trim();
  errors.phone = !isPhone(form.phone);
  errors.email = !isEmail(form.email);
  errors.message = !form.message.trim();
  if (errors.name || errors.phone || errors.email || errors.message) {
    note.value = { text: "Please complete the highlighted fields correctly.", ok: false };
    return;
  }
  sending.value = true;
  const res = await saveLead("contact", { ...form });
  if (!res.ok) {
    note.value = { text: res.errors?._ || "Could not send right now — please call us.", ok: false };
    sending.value = false;
    return;
  }
  note.value = {
    text: `Thank you, ${form.name.split(" ")[0]}! Your message has been sent — we will contact ${form.phone} within one working day.`,
    ok: true,
  };
  showToast("Request received. Talk soon!");
  Object.assign(form, { name: "", phone: "", email: "", subject: services[0].title, message: "" });
  sending.value = false;
}

const faqs = [
  ["Where exactly is the head office?", "House 12, Road 5, DOHS Baridhara, Dhaka 1212 — five minutes from Baridhara. Parking available; please bring your NID for the DOHS gate."],
  ["Can I walk in without an appointment?", "You can, but a booked slot guarantees the right specialist is available. Call +880 1711-123456 or use the form above."],
  ["Do you serve clients outside Dhaka?", "Yes — through our Chattogram and Sylhet offices and associate firms in Khulna and Rajshahi. Most monthly compliance is handled remotely anywhere in Bangladesh."],
];
</script>

<template>
  <div>
    <PageHeader title="Contact Us" crumb="Contact Us" img="/images/bg-contact.jpg" />

    <section class="section">
      <div class="container">
        <div class="grid-3" style="margin-bottom: 3rem">
          <div v-for="(o, i) in offices" :key="o.title" class="office-card" data-aos="fade-up" :data-aos-delay="i * 90">
            <span class="cic"><i :class="o.icon"></i></span>
            <h4>{{ o.title }}</h4>
            <ul>
              <li><i class="fa-solid fa-location-dot li"></i> {{ o.address }}</li>
              <li><i class="fa-solid fa-phone li"></i> {{ o.phone }}</li>
              <li><i class="fa-solid fa-envelope li"></i> {{ o.email }}</li>
              <li><i class="fa-regular fa-clock li"></i> Sat–Thu: 9.00 am – 6.00 pm</li>
            </ul>
          </div>
        </div>

        <div class="two-col" style="align-items: stretch">
          <form
            class="form-card"
            data-aos="fade-right"
            style="border: 1px solid var(--line)"
            novalidate
            @submit.prevent="submit"
          >
            <h3>Contact Form</h3>
            <div class="form-row">
              <div class="form-group">
                <label>Name *</label>
                <input v-model="form.name" type="text" placeholder="Your full name" :class="{ err: errors.name }" />
              </div>
              <div class="form-group">
                <label>Phone *</label>
                <input v-model="form.phone" type="tel" placeholder="01XXX-XXXXXX" :class="{ err: errors.phone }" />
              </div>
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input v-model="form.email" type="email" placeholder="you@company.com.bd" :class="{ err: errors.email }" />
            </div>
            <div class="form-group">
              <label>Subject</label>
              <select v-model="form.subject">
                <option v-for="s in services" :key="s.slug">{{ s.title }}</option>
                <option>Careers / Articleship</option>
                <option>Other</option>
              </select>
            </div>
            <div class="form-group">
              <label>Message *</label>
              <textarea v-model="form.message" rows="5" placeholder="How can we help?" :class="{ err: errors.message }"></textarea>
            </div>
            <button class="btn btn-primary btn-block" type="submit" :disabled="sending">
              <i class="fa-solid fa-paper-plane"></i> Send Message
            </button>
            <p class="form-note" :class="note.text ? (note.ok ? 'ok' : 'bad') : ''" role="status">{{ note.text }}</p>
          </form>

          <div class="map-wrap" data-aos="fade-left">
            <img src="/images/maps.jpg" alt="Map — ETAX head office, DOHS Baridhara, Dhaka" />
            <div class="map-pin"><i class="fa-solid fa-location-dot"></i> ETAX — DOHS Baridhara, Dhaka</div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-ice">
      <div class="container">
        <SectionHead eyebrow="Quick answers" title="Frequently Asked Questions" center />
        <div style="max-width: 860px; margin: auto"><FaqBlock :items="faqs" /></div>
      </div>
    </section>
  </div>
</template>
