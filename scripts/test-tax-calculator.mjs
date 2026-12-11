import assert from "node:assert/strict";
import { calculateBangladeshTax } from "../src/lib/tax.js";

const zeroTax = calculateBangladeshTax({ taxableIncome: 400000, category: "general" });
assert.equal(zeroTax.grossTax, 0);
assert.equal(zeroTax.payable, 0);

const slabTax = calculateBangladeshTax({ taxableIncome: 700000, category: "general" });
assert.equal(slabTax.grossTax, 30000);
assert.equal(slabTax.taxFree, 400000);

const specialThreshold = calculateBangladeshTax({ taxableIncome: 500000, category: "disabilityThirdGender" });
assert.equal(specialThreshold.taxFree, 525000);
assert.equal(specialThreshold.payable, 0);

const dependentAllowance = calculateBangladeshTax({
  taxableIncome: 550000, category: "general", hasDisabledChild: true, disabledChildren: 3,
});
assert.equal(dependentAllowance.taxFree, 550000);
assert.equal(dependentAllowance.payable, 0);

const rebate = calculateBangladeshTax({
  taxableIncome: 1000000, category: "general", dps: 120000, savingsCertificates: 500000,
  otherInvestment: 100000, insurancePremium: 50000, sumInsured: 100000,
});
assert.equal(rebate.eligibleInvestment, 730000);
assert.equal(rebate.grossTax, 75000);
assert.equal(rebate.rebate, 30000);
assert.equal(rebate.taxAfterRebate, 45000);

const rebateYearDifference2026 = calculateBangladeshTax({
  taxYear: "2026-2027", taxableIncome: 3000000, category: "general", otherInvestment: 500000,
});
const rebateYearDifference2027 = calculateBangladeshTax({
  taxYear: "2027-2028", taxableIncome: 3000000, category: "general", otherInvestment: 500000,
});
assert.equal(rebateYearDifference2026.rebate, 50000);
assert.equal(rebateYearDifference2027.rebate, 75000);

const newFilerMinimum = calculateBangladeshTax({ taxableIncome: 400500, category: "general", firstReturn: true });
assert.equal(newFilerMinimum.minimumTax, 1000);
assert.equal(newFilerMinimum.taxBeforeCredits, 1000);

const credit = calculateBangladeshTax({
  taxableIncome: 700000, category: "general", netAssets: 50000000, aitTds: 50000,
});
assert.equal(credit.surchargeRate, 10);
assert.equal(credit.surcharge, 3000);
assert.equal(credit.excessCredit, 17000);

console.log("Bangladesh personal tax calculator tests passed.");
