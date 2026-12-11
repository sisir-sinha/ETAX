<script setup>
import { reactive, computed, ref } from "vue";
import SectionHead from "./SectionHead.vue";
import { site } from "../stores/site";
import { bdt } from "../lib/utils";
import { calculateBangladeshTax } from "../lib/tax";

const form = reactive({
  taxYear: "2027-2028",
  category: "general",
  location: "dhaka",
  taxableIncome: "",
  netAssets: "",
  aitTds: "",
  firstReturn: false,
  hasDisabledChild: false,
  disabledChildren: 1,
  dps: "",
  savingsCertificates: "",
  otherInvestment: "",
  insurancePremium: "",
  sumInsured: "",
  multipleCars: false,
  largeResidentialProperty: false,
});
const result = ref(null);
const error = ref("");

const categoryKeys = ["general", "femaleSenior", "disabilityThirdGender", "freedomFighter"];
const categoryDefaults = [
  { label: "General taxpayer", exemption: 400000 },
  { label: "Woman or age 65+", exemption: 450000 },
  { label: "Person with disability / third gender", exemption: 525000 },
  { label: "Gazetted freedom fighter / July warrior", exemption: 550000 },
];
const categoryOptions = computed(() => categoryDefaults.map((fallback, index) => ({
  value: categoryKeys[index],
  label: site.taxCategories?.[index]?.label || fallback.label,
  threshold: Number(site.taxCategories?.[index]?.exemption ?? fallback.exemption),
})));
const years = ["2027-2028", "2026-2027"];
const currentThreshold = computed(() => categoryOptions.value.find((item) => item.value === form.category)?.threshold || 400000);
const eligibleInvestment = computed(() =>
  Math.min(Number(form.dps) || 0, 120000)
  + Math.min(Number(form.savingsCertificates) || 0, 500000)
  + (Number(form.otherInvestment) || 0)
  + Math.min(Number(form.insurancePremium) || 0, (Number(form.sumInsured) || 0) * 0.1),
);
const resultRows = computed(() => {
  if (!result.value) return [];
  const tax = result.value;
  return [
    ["Taxable annual income", bdt(tax.income)],
    ["Tax-free threshold", bdt(tax.taxFree)],
    ["Gross slab-based tax", bdt(tax.grossTax)],
    ["Eligible investment amount", bdt(tax.eligibleInvestment)],
    ["Less: investment tax rebate", `− ${bdt(tax.rebate)}`],
    ["Tax after rebate", bdt(tax.taxAfterRebate)],
    [tax.surchargeRate ? `Surcharge (${tax.surchargeRate}%)` : "Surcharge", bdt(tax.surcharge)],
    ["Minimum tax applied", bdt(tax.minimumTax)],
    ["Tax before AIT/TDS credit", bdt(tax.taxBeforeCredits)],
    ["Less: advance / source tax paid", `− ${bdt(tax.aitTds)}`],
  ];
});

function calculate() {
  const income = Number(form.taxableIncome);
  if (form.taxableIncome === "" || !Number.isFinite(income) || income < 0) {
    error.value = "Enter a valid annual taxable income (zero or more).";
    result.value = null;
    return;
  }
  error.value = "";
  result.value = calculateBangladeshTax(form, {
    taxBrackets: site.taxBrackets,
    taxCategories: site.taxCategories,
    taxRebateInvestmentRate: site.taxRebateInvestmentRate,
    taxRebateIncomeRate: site.taxRebateIncomeRate,
    taxRebateCap: site.taxRebateCap,
    taxRebateInvestmentRate2026: site.taxRebateInvestmentRate2026,
    taxRebateCap2026: site.taxRebateCap2026,
    taxMinimumByLocation: {
      dhaka: site.taxMinimumDhaka,
      "other-city": site.taxMinimumOtherCity,
      outside: site.taxMinimumOutsideCity,
    },
    taxMinimumNewTaxpayer: site.taxMinimumNewTaxpayer,
    taxSurchargeBrackets: site.taxSurchargeBrackets,
    taxSurchargeTriggerRate: site.taxSurchargeTriggerRate,
  });
}
function reset() {
  Object.assign(form, {
    taxYear: "2027-2028", category: "general", location: "dhaka",
    taxableIncome: "", netAssets: "", aitTds: "", firstReturn: false,
    hasDisabledChild: false, disabledChildren: 1, dps: "", savingsCertificates: "",
    otherInvestment: "", insurancePremium: "", sumInsured: "",
    multipleCars: false, largeResidentialProperty: false,
  });
  error.value = "";
  result.value = null;
}
</script>

<template>
  <section class="section section-ice">
    <div class="container">
      <SectionHead
        eyebrow="Free Tool"
        title="Bangladesh Income Tax Calculator"
        text="Estimate personal income tax using the assessment-year slabs, investment rebate, minimum tax, surcharge and AIT/TDS credits."
      />
      <div class="calc calc-bd">
        <form class="form-card calc-form" novalidate @submit.prevent="calculate">
          <div class="calc-form-grid">
            <div class="form-group">
              <label for="tax-year">Assessment year</label>
              <select id="tax-year" v-model="form.taxYear">
                <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
              </select>
              <small>Current calculator schedules are provided for 2026–27 and 2027–28.</small>
            </div>
            <div class="form-group">
              <label for="tax-category">Taxpayer category</label>
              <select id="tax-category" v-model="form.category">
                <option v-for="item in categoryOptions" :key="item.value" :value="item.value">{{ item.label }}</option>
              </select>
              <small>Current tax-free threshold: {{ bdt(currentThreshold + (form.hasDisabledChild ? (Number(form.disabledChildren) || 0) * 50000 : 0)) }}</small>
            </div>
            <div class="form-group">
              <label for="tax-location">Income location</label>
              <select id="tax-location" v-model="form.location">
                <option value="dhaka">Dhaka / Chattogram City Corporation</option>
                <option value="other-city">Other City Corporation</option>
                <option value="outside">Outside City Corporation</option>
              </select>
            </div>
            <div class="form-group">
              <label for="tax-income">Total annual taxable income (BDT) *</label>
              <input id="tax-income" v-model="form.taxableIncome" type="number" min="0" step="1000" placeholder="e.g. 1,200,000" />
              <small>Enter taxable income after exempt income and allowable adjustments.</small>
            </div>
            <div class="form-group">
              <label for="tax-assets">Net assets for surcharge (BDT)</label>
              <input id="tax-assets" v-model="form.netAssets" type="number" min="0" step="10000" placeholder="e.g. 25,000,000" />
            </div>
            <div class="form-group">
              <label for="tax-ait">Advance / source tax already paid (AIT/TDS)</label>
              <input id="tax-ait" v-model="form.aitTds" type="number" min="0" step="1000" placeholder="e.g. 40,000" />
            </div>
          </div>

          <div class="calc-checks">
            <label class="calc-check"><input v-model="form.firstReturn" type="checkbox" /> First-time return filer (minimum tax may be ৳1,000)</label>
            <label class="calc-check"><input v-model="form.hasDisabledChild" type="checkbox" /> Parent / legal guardian of a person with disability</label>
            <label class="calc-check"><input v-model="form.multipleCars" type="checkbox" /> Owns more than one motor vehicle</label>
            <label class="calc-check"><input v-model="form.largeResidentialProperty" type="checkbox" /> Residential property exceeds 8,000 sq ft</label>
          </div>
          <div v-if="form.hasDisabledChild" class="form-group calc-child-count">
            <label for="disabled-children">Number of eligible dependent children</label>
            <input id="disabled-children" v-model.number="form.disabledChildren" type="number" min="0" step="1" />
            <small>Threshold increases by ৳50,000 per eligible child/dependent; only one parent may claim this benefit.</small>
          </div>

          <div class="calc-investments">
            <h4>Eligible investments for tax rebate</h4>
            <p>Enter amounts actually paid during the income year. DPS and savings certificate limits are applied automatically.</p>
            <div class="calc-form-grid">
              <div class="form-group">
                <label for="dps">DPS investment (max ৳120,000)</label>
                <input id="dps" v-model="form.dps" type="number" min="0" step="1000" placeholder="৳" />
              </div>
              <div class="form-group">
                <label for="savings">Savings certificates (max ৳500,000)</label>
                <input id="savings" v-model="form.savingsCertificates" type="number" min="0" step="1000" placeholder="৳" />
              </div>
              <div class="form-group">
                <label for="other-investment">Other approved investment</label>
                <input id="other-investment" v-model="form.otherInvestment" type="number" min="0" step="1000" placeholder="৳" />
              </div>
              <div class="form-group">
                <label for="insurance-premium">Life insurance annual premium</label>
                <input id="insurance-premium" v-model="form.insurancePremium" type="number" min="0" step="1000" placeholder="৳" />
              </div>
              <div class="form-group">
                <label for="sum-insured">Insurance sum insured</label>
                <input id="sum-insured" v-model="form.sumInsured" type="number" min="0" step="1000" placeholder="৳" />
              </div>
            </div>
            <div class="calc-investment-total">Estimated eligible investments: <strong>{{ bdt(eligibleInvestment) }}</strong></div>
          </div>

          <button class="btn btn-navy btn-block" type="submit"><i class="fa-solid fa-calculator"></i> Calculate tax</button>
          <button class="btn btn-outline calc-reset" type="button" @click="reset">Reset</button>
          <p v-if="error" class="form-note bad" role="alert">{{ error }}</p>
        </form>

        <div class="calc-output calc-result" aria-live="polite">
          <h4><i class="fa-solid fa-file-invoice-dollar" style="color: var(--orange)"></i> Your estimated tax</h4>
          <div class="calc-result-year">Assessment year {{ result?.year || form.taxYear }}</div>
          <div class="calc-total">{{ result ? bdt(result.excessCredit || result.payable) : "৳0" }}</div>
          <div class="calc-result-caption">{{ result?.excessCredit ? "Estimated refundable / excess tax credit" : "Estimated balance payable after AIT/TDS" }}</div>
          <div class="calc-rows">
            <div v-if="result" v-for="([label, value], i) in resultRows" :key="i" class="cr"><span>{{ label }}</span><strong>{{ value }}</strong></div>
            <div v-else class="cr"><span>Enter your details and calculate to see the breakdown.</span></div>
          </div>
          <div v-if="result" class="calc-breakdown">
            <h5>Slab calculation</h5>
            <div v-for="(row, i) in result.rows" :key="i" class="cr">
              <span>{{ row.label }} <small>({{ bdt(row.amount) }} @ {{ row.rate }})</small></span>
              <strong>{{ bdt(row.tax) }}</strong>
            </div>
            <div class="cr"><span>Effective rate on taxable income</span><strong>{{ result.effectiveRate.toFixed(2) }}%</strong></div>
          </div>
          <p v-if="result?.excessCredit" class="calc-credit-note">Excess credit: {{ bdt(result.excessCredit) }}</p>
          <p class="calc-note">{{ site.taxCalculatorNote || "Estimate only. Tax treatment may vary by source of income, allowable deductions, exemptions and current NBR rules. Please verify before filing." }}</p>
          <p class="calc-source">Calculation schedule: 2026–27 / 2027–28 rules summarized from <a href="https://bdtaxation.com/calculator/income-tax-calculator-bd" target="_blank" rel="noopener">the reference calculator</a>. This is an estimate, not a filed return or tax advice.</p>
        </div>
      </div>
    </div>
  </section>
</template>
