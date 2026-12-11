<script setup>
import { ref, reactive } from "vue";
import SectionHead from "./SectionHead.vue";
import { bdt } from "../lib/utils";

const form = reactive({ income: "", category: "350000", invest: "" });
const incomeErr = ref(false);
const note = ref("");
const result = ref(null); // { payable, rows, eff }

const SLABS = [
  [100000, 0.05, "Next ৳1,00,000 @ 5%"],
  [300000, 0.1, "Next ৳3,00,000 @ 10%"],
  [400000, 0.15, "Next ৳4,00,000 @ 15%"],
  [500000, 0.2, "Next ৳5,00,000 @ 20%"],
  [Infinity, 0.25, "Balance @ 25%"],
];

function calcTax(income, free, invest) {
  let rest = Math.max(0, income - free);
  let tax = 0;
  const rows = [[`First ${bdt(free)} @ 0%`, "৳0"]];
  for (const [limit, rate, label] of SLABS) {
    if (rest <= 0) break;
    const amt = Math.min(rest, limit);
    const t = amt * rate;
    tax += t;
    rest -= amt;
    rows.push([`${label} (on ${bdt(amt)})`, bdt(t)]);
  }
  const rebateCap = Math.min(invest * 0.15, income * 0.03, 1000000);
  const rebate = Math.min(rebateCap, tax);
  if (rebate > 0) rows.push(["Less: investment rebate (est.)", "− " + bdt(rebate)]);
  let payable = tax - rebate;
  if (income > free && payable > 0 && payable < 5000) {
    rows.push(["Minimum tax applied (Dhaka area)", bdt(5000)]);
    payable = 5000;
  }
  return { payable, rows, eff: income ? (payable / income) * 100 : 0 };
}

function submit() {
  const val = parseFloat(form.income);
  if (!(val >= 0) || form.income === "") {
    incomeErr.value = true;
    note.value = "Enter your annual taxable income to calculate.";
    return;
  }
  incomeErr.value = false;
  note.value = "";
  result.value = calcTax(val, +form.category, parseFloat(form.invest) || 0);
}
</script>

<template>
  <section class="section section-ice">
    <div class="container">
      <SectionHead
        eyebrow="Free Tool"
        title="Personal Income Tax Calculator"
        text="Estimate your annual income tax in seconds. Slab-based estimator for individual taxpayers — for guidance only."
      />
      <div class="calc">
        <form class="form-card" data-aos="fade-right" novalidate @submit.prevent="submit">
          <div class="form-group">
            <label>Annual taxable income (BDT) *</label>
            <input
              v-model="form.income"
              type="number"
              min="0"
              step="1000"
              placeholder="e.g. 1200000"
              :class="{ err: incomeErr }"
            />
          </div>
          <div class="form-group">
            <label>Taxpayer category</label>
            <select v-model="form.category">
              <option value="350000">General (tax-free up to ৳3,50,000)</option>
              <option value="400000">Woman / Senior citizen 65+ (up to ৳4,00,000)</option>
              <option value="475000">Third gender / Person with disability (up to ৳4,75,000)</option>
              <option value="500000">Gazetted freedom fighter (up to ৳5,00,000)</option>
            </select>
          </div>
          <div class="form-group">
            <label>Eligible investment for rebate (BDT, optional)</label>
            <input v-model="form.invest" type="number" min="0" step="1000" placeholder="e.g. 150000" />
          </div>
          <button class="btn btn-navy btn-block" type="submit">
            <i class="fa-solid fa-calculator"></i> Calculate My Tax
          </button>
          <p class="form-note" :class="note ? 'bad' : ''" role="status">{{ note }}</p>
        </form>

        <div class="calc-output" data-aos="fade-left">
          <h4>
            <i class="fa-solid fa-file-invoice-dollar" style="color: var(--orange)"></i> Your Estimate
          </h4>
          <div class="calc-total">{{ result ? bdt(result.payable) : "৳0" }}</div>
          <div class="calc-rows">
            <template v-if="result">
              <div v-for="([l, v], i) in result.rows" :key="i" class="cr">
                <span>{{ l }}</span><strong>{{ v }}</strong>
              </div>
              <div class="cr" style="border: 0">
                <span>Effective tax rate</span><strong>{{ result.eff.toFixed(2) }}%</strong>
              </div>
            </template>
            <div v-else class="cr"><span>Enter your income and press calculate…</span></div>
          </div>
          <p class="calc-note">
            Illustrative slabs: 5% / 10% / 15% / 20% / 25% above the tax-free threshold; investment
            rebate shown at 15% of eligible investment, capped as per rules. Rates change with each
            Finance Act and minimum tax may apply — book a free consultation for an exact computation.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
