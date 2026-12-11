<script setup>
import { reactive, ref, watch } from "vue";
import { services, site } from "../stores/site";
import { saveLead } from "../lib/leads";
import { isEmail, isPhone } from "../lib/utils";
import { ui, closeQuote, showToast } from "../stores/ui";

const form = reactive({ name: "", phone: "", email: "", service: "", message: "" });
const errors = reactive({ name: false, phone: false, email: false, service: false });
const note = ref({ text: "", ok: false });
const sending = ref(false);

// "Get this service" buttons preselect a service.
watch(
  () => ui.quoteOpen,
  (open) => {
    if (!open) return;
    form.service = ui.quoteService || "";
    note.value = { text: "", ok: false };
  }
);

async function submit() {
  errors.name = !form.name.trim();
  errors.phone = !isPhone(form.phone);
  errors.email = Boolean(form.email) && !isEmail(form.email);
  errors.service = !form.service;
  if (errors.name || errors.phone || errors.email || errors.service) {
    note.value = { text: "Please complete the highlighted fields correctly.", ok: false };
    return;
  }
  sending.value = true;
  const res = await saveLead("quote", { ...form });
  if (!res.ok) {
    note.value = { text: res.errors?._ || "Could not send right now — please call us.", ok: false };
    sending.value = false;
    return;
  }
  note.value = {
    text: `Thank you, ${form.name.split(" ")[0]}! A consultant will call ${form.phone} within one working day.`,
    ok: true,
  };
  showToast("Quote request received — we'll call you back shortly.");
  Object.assign(form, { name: "", phone: "", email: "", service: "", message: "" });
  sending.value = false;
  setTimeout(closeQuote, 1600);
}
</script>

<template>
  <div class="modal" :class="{ open: ui.quoteOpen }" :aria-hidden="!ui.quoteOpen" role="dialog" aria-modal="true" aria-labelledby="quoteTitle">
    <div class="modal-backdrop" @click="closeQuote"></div>
    <div class="modal-card">
      <button class="modal-close" aria-label="Close" @click="closeQuote"><i class="fa-solid fa-xmark"></i></button>
      <span class="eyebrow">Free consultation</span>
      <h3 id="quoteTitle">Request a Free Quote</h3>
      <p class="modal-sub">Tell us what you need — a consultant will call you back within one working day.</p>
      <form novalidate @submit.prevent="submit">
        <div class="form-row">
          <div class="form-group">
            <label for="qName">Your name *</label>
            <input id="qName" v-model="form.name" type="text" placeholder="e.g. Md. Ariful Islam" :class="{ err: errors.name }" />
          </div>
          <div class="form-group">
            <label for="qPhone">Phone *</label>
            <input id="qPhone" v-model="form.phone" type="tel" placeholder="01XXX-XXXXXX" :class="{ err: errors.phone }" />
          </div>
        </div>
        <div class="form-group">
          <label for="qEmail">Email</label>
          <input id="qEmail" v-model="form.email" type="email" placeholder="you@company.com.bd" :class="{ err: errors.email }" />
        </div>
        <div class="form-group">
          <label for="qService">Service needed *</label>
          <select id="qService" v-model="form.service" :class="{ err: errors.service }">
            <option value="">Select a service…</option>
            <option v-for="s in services" :key="s.slug">{{ s.title }}</option>
            <option>Not sure — advise me</option>
          </select>
        </div>
        <div class="form-group">
          <label for="qMsg">Briefly describe your requirement</label>
          <textarea id="qMsg" v-model="form.message" rows="3" placeholder="e.g. Need VAT registration and monthly return filing for a trading company…"></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-block" :disabled="sending">
          <i class="fa-solid fa-phone-volume"></i> Request Call Back
        </button>
        <p class="form-note" :class="note.text ? (note.ok ? 'ok' : 'bad') : ''" role="status">{{ note.text }}</p>
        <p class="form-note" style="font-size: 0.78rem">Or call {{ site.phone }} — Sat–Thu, 9am–6pm.</p>
      </form>
    </div>
  </div>
</template>
