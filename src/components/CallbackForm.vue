<script setup>
import { ref, reactive } from "vue";
import { services, site } from "../stores/site";
import { saveLead } from "../lib/leads";
import { isPhone } from "../lib/utils";
import { showToast } from "../stores/ui";

defineProps({ fromSides: { type: Boolean, default: false } });

const form = reactive({ name: "", phone: "", topic: services[0].title, message: "" });
const errors = reactive({ name: false, phone: false });
const note = ref({ text: "", ok: false });
const sending = ref(false);

async function submit() {
  errors.name = !form.name.trim();
  errors.phone = !isPhone(form.phone);
  if (errors.name || errors.phone) {
    note.value = { text: "Please complete the highlighted fields correctly.", ok: false };
    return;
  }
  sending.value = true;
  const res = await saveLead("callback", { ...form, topic: form.topic });
  if (!res.ok) {
    note.value = { text: res.errors?._ || "Could not send — please call us instead.", ok: false };
    sending.value = false;
    return;
  }
  note.value = {
    text: `Thank you, ${form.name.split(" ")[0]}! Your call-back request is booked — we will contact ${form.phone} within one working day.`,
    ok: true,
  };
  showToast("Request received. Talk soon!");
  Object.assign(form, { name: "", phone: "", topic: services[0].title, message: "" });
  sending.value = false;
}
</script>

<template>
  <section class="section" style="padding-top: 0">
    <div class="container">
      <div class="callback" data-aos="fade-up">
        <div :data-aos="fromSides ? 'fade-right' : undefined" :data-aos-delay="fromSides ? 80 : undefined">
          <span class="eyebrow" style="color: #ffb38f">Request a Free Call Back</span>
          <h2>How Can We Help?</h2>
          <p>
            Assessment notice, VAT audit, new company or just a question about your return — leave
            your number and a senior consultant (not a call centre) will ring you back.
          </p>
          <ul class="callback-contacts">
            <li>
              <span class="cic"><i class="fa-solid fa-phone-volume"></i></span>
              <div><strong>Hotline</strong><span>{{ site.phone }} (Sat–Thu, 9am–6pm)</span></div>
            </li>
            <li>
              <span class="cic"><i class="fa-solid fa-envelope-open-text"></i></span>
              <div><strong>Email us</strong><span>{{ site.email }}</span></div>
            </li>
            <li>
              <span class="cic"><i class="fa-solid fa-location-dot"></i></span>
              <div><strong>Head office</strong><span>{{ site.address }}</span></div>
            </li>
          </ul>
        </div>
        <form
          class="form-card"
          novalidate
          :data-aos="fromSides ? 'fade-left' : undefined"
          :data-aos-delay="fromSides ? 140 : undefined"
          @submit.prevent="submit"
        >
          <h3><i class="fa-solid fa-headset" style="color: var(--orange)"></i> Request a Call Back</h3>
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
            <label>Topic</label>
            <select v-model="form.topic">
              <option v-for="s in services" :key="s.slug">{{ s.title }}</option>
              <option>Something else</option>
            </select>
          </div>
          <div class="form-group">
            <label>Message</label>
            <textarea v-model="form.message" rows="3" placeholder="Briefly, what do you need?"></textarea>
          </div>
          <button class="btn btn-primary btn-block" type="submit" :disabled="sending">
            <i class="fa-solid fa-paper-plane"></i> Send Request
          </button>
          <p class="form-note" :class="note.text ? (note.ok ? 'ok' : 'bad') : ''" role="status">
            {{ note.text }}
          </p>
        </form>
      </div>
    </div>
  </section>
</template>
