const TAX_YEARS = ["2027-2028", "2026-2027"];
const BASE_TAX_FREE = {
  general: 400000,
  femaleSenior: 450000,
  disabilityThirdGender: 525000,
  freedomFighter: 550000,
};
const BRACKETS = [
  { label: "Next ৳300,000", limit: 300000, rate: 10 },
  { label: "Next ৳400,000", limit: 400000, rate: 15 },
  { label: "Next ৳500,000", limit: 500000, rate: 20 },
  { label: "Next ৳2,000,000", limit: 2000000, rate: 25 },
  { label: "Remaining balance", limit: 0, rate: 30 },
];

const amount = (value) => Math.max(0, Number(value) || 0);

export function calculateBangladeshTax(input, settings = {}) {
  const year = TAX_YEARS.includes(input.taxYear) ? input.taxYear : TAX_YEARS[0];
  const income = amount(input.taxableIncome);
  const childCount = Math.floor(amount(input.disabledChildren));
  const category = input.category || "general";
  const categoryIndex = Object.keys(BASE_TAX_FREE).indexOf(category);
  const configuredThreshold = categoryIndex >= 0 ? settings.taxCategories?.[categoryIndex]?.exemption : undefined;
  const baseThreshold = Number(configuredThreshold ?? settings.taxThresholds?.[category] ?? BASE_TAX_FREE[category] ?? BASE_TAX_FREE.general);
  const childAllowance = input.hasDisabledChild ? childCount * 50000 : 0;
  const taxFree = baseThreshold + childAllowance;
  const brackets = Array.isArray(settings.taxBrackets) && settings.taxBrackets.length
    ? settings.taxBrackets
    : BRACKETS;

  let remaining = Math.max(0, income - taxFree);
  let grossTax = 0;
  const rows = [{ label: "Tax-free threshold", amount: taxFree, rate: "0%", tax: 0 }];
  for (const slab of brackets) {
    if (remaining <= 0) break;
    const limit = amount(slab.limit);
    const rate = amount(slab.rate);
    const taxableInSlab = limit === 0 ? remaining : Math.min(remaining, limit);
    const slabTax = taxableInSlab * rate / 100;
    grossTax += slabTax;
    rows.push({
      label: slab.label || "Income slab",
      amount: taxableInSlab,
      rate: `${rate}%`,
      tax: slabTax,
    });
    remaining -= taxableInSlab;
  }

  const dps = Math.min(amount(input.dps), 120000);
  const savingsCertificates = Math.min(amount(input.savingsCertificates), 500000);
  const insurancePremium = Math.min(amount(input.insurancePremium), amount(input.sumInsured) * 0.1);
  const otherInvestment = amount(input.otherInvestment);
  const eligibleInvestment = dps + savingsCertificates + insurancePremium + otherInvestment;
  const is2026 = year === "2026-2027";
  const rebateIncomeRate = settings.taxRebateIncomeRate ?? 3;
  const rebateInvestmentRate = is2026
    ? (settings.taxRebateInvestmentRate2026 ?? 10)
    : (settings.taxRebateInvestmentRate ?? 15);
  const rebateCap = is2026
    ? (settings.taxRebateCap2026 ?? 750000)
    : (settings.taxRebateCap ?? 1000000);
  const rebate = Math.min(
    grossTax,
    income * amount(rebateIncomeRate) / 100,
    eligibleInvestment * amount(rebateInvestmentRate) / 100,
    amount(rebateCap),
  );
  const taxAfterRebate = Math.max(0, grossTax - rebate);

  const netAssets = amount(input.netAssets);
  const hasSurchargeTrigger = Boolean(input.multipleCars || input.largeResidentialProperty);
  const surchargeBrackets = Array.isArray(settings.taxSurchargeBrackets) && settings.taxSurchargeBrackets.length
    ? settings.taxSurchargeBrackets
    : [
      { threshold: 40000000, rate: 10 },
      { threshold: 100000000, rate: 20 },
      { threshold: 200000000, rate: 30 },
      { threshold: 500000000, rate: 35 },
    ];
  let surchargeRate = hasSurchargeTrigger ? amount(settings.taxSurchargeTriggerRate ?? 10) : 0;
  for (const bracket of surchargeBrackets) {
    if (netAssets > amount(bracket.threshold)) surchargeRate = Math.max(surchargeRate, amount(bracket.rate));
  }
  const surcharge = taxAfterRebate * surchargeRate / 100;

  const firstReturn = Boolean(input.firstReturn);
  const locationMinimum = settings.taxMinimumByLocation?.[input.location];
  const regularMinimum = amount(locationMinimum ?? settings.taxMinimum ?? 5000);
  const minimumTax = income > taxFree ? (firstReturn ? amount(settings.taxMinimumNewTaxpayer ?? 1000) : regularMinimum) : 0;
  const taxBeforeCredits = Math.max(taxAfterRebate + surcharge, minimumTax);
  const aitTds = amount(input.aitTds);
  const payable = Math.max(0, taxBeforeCredits - aitTds);
  const excessCredit = Math.max(0, aitTds - taxBeforeCredits);

  return {
    year,
    income,
    category,
    taxFree,
    grossTax,
    rows,
    eligibleInvestment,
    rebate,
    taxAfterRebate,
    minimumTax,
    surchargeRate,
    surcharge,
    taxBeforeCredits,
    aitTds,
    payable,
    excessCredit,
    effectiveRate: income ? taxBeforeCredits / income * 100 : 0,
    taxYears: TAX_YEARS,
  };
}

export const taxCalculatorReference = "https://bdtaxation.com/calculator/income-tax-calculator-bd";
