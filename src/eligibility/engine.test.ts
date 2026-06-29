import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, type Application } from "./engine.ts";

// A clean salaried file, comfortably inside every limit.
const cleanSalaried: Application = {
  loanAmount: 2_500_000, // ₹25L → ≤30L slab, 90% LTV cap
  propertyValue: 4_000_000, // LTV = 0.625, well under cap
  monthlyIncome: 150_000,
  monthlyObligations: 10_000, // proposed+existing EMI stays well under FOIR cap
  cibil: 780,
  ageAtMaturity: 55,
  employmentType: "salaried",
};

test("clean salaried file within all limits is eligible with a High band", () => {
  const v = evaluate(cleanSalaried);
  assert.equal(v.eligibility, "eligible");
  assert.equal(v.band, "High");
  assert.equal(v.maxLtv, 0.9);
  assert.ok(Math.abs(v.ltv - 0.625) < 1e-9, `ltv was ${v.ltv}`);
  assert.deepEqual(v.flags, []);
});

test("LTV over the slab cap is conditional (fixable by down-payment), not a hard reject", () => {
  // ₹25L loan, ₹26L property → LTV ≈ 0.96 > 0.90 cap. FOIR still fine.
  const v = evaluate({ ...cleanSalaried, propertyValue: 2_600_000 });
  assert.equal(v.eligibility, "conditional");
  assert.ok(v.flags.includes("ltv_exceeds_cap"));
  assert.equal(v.band, "Low");
});

test("FOIR over the cap is a hard not_eligible with the foir flag", () => {
  // Heavy existing obligations push FOIR past the cap.
  const v = evaluate({ ...cleanSalaried, monthlyObligations: 80_000 });
  assert.equal(v.eligibility, "not_eligible");
  assert.ok(v.flags.includes("foir_exceeds_cap"));
  assert.equal(v.band, "Low");
});

test("verdict is deterministic — same input yields an identical verdict", () => {
  assert.deepEqual(evaluate(cleanSalaried), evaluate(cleanSalaried));
});
