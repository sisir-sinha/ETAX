<script setup>
import { ref, reactive, computed } from "vue";
import SectionHead from "./SectionHead.vue";
import { site } from "../stores/site";
import { bdt } from "../lib/utils";

const form = reactive({ income: "", category: "350000", invest: "" });
const incomeErr = ref(false);
const note = ref("");
const result = ref(null);

const categories = computed(() => Array.isArray(site.taxCategories) && site.taxCategories.length
  ? site.taxCategories
  : [{ label: "General", exemption: 350000 }]);

function calcTax(income, free, invest) {
  let remaining = Math.max(0, income - free);
  let tax = 0;
  const rows = [[`First ${bdt(free)} @ 0%`, "৳0"]];
  const brackets = Array.isArray(site.taxBrackets) && site.taxBrackets.length
    ? site.taxBrackets
    : [{ label: "Remaining balance", limit: 0, rate: 25 }];

  for (const slab of brackets) {
    if (remaining <= 0) break;
    const limit = Math.max(0, Number(slab.limit) || 0);
    const rate = Math.max(0, Number(slab.rate) || 0);
    const amount = limit === 0 ? remaining : Math.min(remaining, limit);
    const slabTax = amount * rate / 100;
    tax += slabTax;
    remaining -= amount;
    const label = limit === 0
      ? `${slab.label || "Remaining balance"} @ ${rate}%`
      : `${slab.label || "Next slab"} ${bdt(limit)} @ ${rate}%`;
    rows.push([`${label} (on ${bdt(amount)})`, bdt(slabTax)]);
  }

  const rebateInvestmentRate = Math.max(0, Number(site.taxRebateInvestmentRate) || 0);
  const rebateIncomeRate = Math.max(0, Number(site.taxRebateIncomeRate) || 0);
  const rebateCapLimit = Math.max(0, Number(site.taxRebateCap) || 0);
  const rebateCap = Math.min(invest * rebateInvestmentRate / 100, income * rebateIncomeRate / 100, rebateCapLimit);
  const rebate = Math.min(rebateCap, tax);
  if (rebate > 0) rows.push(["Less: investment rebate (estimate)", "− " + bdt(rebate)]);

  let payable = tax - rebate;
  const minimum = Math.max(0, Number(site.taxMinimumDhaka) || 0);
  if (income > free && payable > 0 && payable < minimum) {
    rows.push(["Minimum tax applied", bdt(minimum)]);
    payable = minimum;
  }
  return { payable, rows, eff: income ? (payable / income) * 100 : 0 };
}

function submit() {
  const income = Number(form.income);
  if (!Number.isFinite(income) || income < 0 || form.income === "") {
    incomeErr.value = true;
    note.value = "Enter your annual taxable income to calculate.";
    return;
  }
  incomeErr.value = false;
  note.value = "";
  result.value = calcTax(income, Number(form.category) || 0, Math.max(0, Number(form.invest) || 0));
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
            <input v-model="form.income" type="number" min="0" step="1000" placeholder="e.g. 1200000" :class="{ err: incomeErr }" />
          </div>
          <div class="form-group">
            <label>Taxpayer category</label>
            <select v-model="form.category">
              <option v-for="(item, i) in categories" :key="i" :value="String(item.exemption)">
                {{ item.label }} (tax-free up to {{ bdt(Number(item.exemption) || 0) }})
              </option>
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
          <h4><i class="fa-solid fa-file-invoice-dollar" style="color: var(--orange)"></i> Your Estimate</h4>
          <div class="calc-total">{{ result ? bdt(result.payable) : "৳0" }}</div>
          <div class="calc-rows">
            <template v-if="result">
              <div v-for="([label, value], i) in result.rows" :key="i" class="cr"><span>{{ label }}</span><strong>{{ value }}</strong></div>
              <div class="cr" style="border: 0"><span>Effective tax rate</span><strong>{{ result.eff.toFixed(2) }}%</strong></div>
            </template>
            <div v-else class="cr"><span>Enter your income and press calculate…</span></div>
          </div>
          <p class="calc-note">{{ site.taxCalculatorNote || "Illustrative estimate only. Confirm current tax rules with a qualified tax professional." }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
