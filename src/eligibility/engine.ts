// Deterministic eligibility rules engine — the load-bearing module.
// Produces a structured verdict from an application. No LLM, no I/O: same input
// always yields the same output. Policy thresholds live in POLICY and are meant
// to be tuned against SBI's published scheme rules (the calibration knob).

export type Application = {
  loanAmount: number; // ₹
  propertyValue: number; // ₹
  monthlyIncome: number; // ₹
  monthlyObligations: number; // ₹, existing EMIs/obligations (excludes the proposed loan)
  cibil?: number;
  ageAtMaturity?: number; // borrower age at loan maturity, years
  employmentType?: "salaried" | "self_employed";
};

export type Eligibility = "eligible" | "conditional" | "not_eligible";
export type Band = "High" | "Medium" | "Low";

export type Verdict = {
  eligibility: Eligibility;
  band: Band;
  foir: number; // (existing obligations + proposed EMI) / income
  ltv: number; // loanAmount / propertyValue
  maxLtv: number; // policy LTV cap for this loan-amount slab
  flags: string[]; // rejection-risk reasons
  tatNormDays: [number, number]; // published SLA norm, not a prediction
};

// ponytail: these are policy values, not magic numbers — they change as SBI
// republishes rates/slabs. Keep them here as the single tuning surface.
export const POLICY = {
  foirCap: 0.55,
  annualRate: 0.085,
  tenureMonths: 240,
  // LTV caps by loan-amount slab (RBI norms): ≤30L → 90%, 30–75L → 80%, >75L → 75%.
  ltvSlabs: [
    { upTo: 3_000_000, maxLtv: 0.9 },
    { upTo: 7_500_000, maxLtv: 0.8 },
    { upTo: Infinity, maxLtv: 0.75 },
  ],
  tatCleanDays: [7, 10] as [number, number],
};

function monthlyEmi(principal: number): number {
  const r = POLICY.annualRate / 12;
  const n = POLICY.tenureMonths;
  const f = Math.pow(1 + r, n);
  return (principal * r * f) / (f - 1);
}

function maxLtvFor(loanAmount: number): number {
  return POLICY.ltvSlabs.find((s) => loanAmount <= s.upTo)!.maxLtv;
}

export function evaluate(app: Application): Verdict {
  const ltv = app.loanAmount / app.propertyValue;
  const maxLtv = maxLtvFor(app.loanAmount);
  const foir = (app.monthlyObligations + monthlyEmi(app.loanAmount)) / app.monthlyIncome;

  // Fatal flags reject the file; fixable flags make it conditional (the DSA can
  // cure it, e.g. a larger down-payment brings LTV under the cap).
  const fatalFlags: string[] = [];
  const fixableFlags: string[] = [];
  if (foir > POLICY.foirCap) fatalFlags.push("foir_exceeds_cap");
  if (ltv > maxLtv) fixableFlags.push("ltv_exceeds_cap");
  const flags = [...fatalFlags, ...fixableFlags];

  const eligibility: Eligibility =
    fatalFlags.length > 0 ? "not_eligible" : fixableFlags.length > 0 ? "conditional" : "eligible";

  // Band reflects headroom against the caps, not just pass/fail.
  let band: Band = "Low";
  if (eligibility === "eligible") {
    const comfortable = foir <= POLICY.foirCap - 0.1 && ltv <= maxLtv - 0.05;
    band = comfortable ? "High" : "Medium";
  }

  return { eligibility, band, foir, ltv, maxLtv, flags, tatNormDays: POLICY.tatCleanDays };
}
