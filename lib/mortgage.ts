export type LoanType = "conventional" | "fha" | "va" | "usda" | "jumbo";
export type CreditBand = "excellent" | "good" | "fair" | "poor";

export interface FinancialInputs {
  annualIncome: number;
  monthlyDebts: number;       // existing debts (car, student loans, credit cards)
  creditBand: CreditBand;
  currentSavings: number;
  monthlySavings: number;     // how much they save per month
  targetPrice: number;
  isVeteran: boolean;
  isRural: boolean;
  loanType: LoanType;
}

export interface LoanOption {
  type: LoanType;
  label: string;
  minDown: number;            // as decimal (0.03 = 3%)
  minCredit: number;
  eligible: boolean;
  reason?: string;
  highlight?: string;
}

export interface MortgageResult {
  // Eligibility
  loanOptions: LoanOption[];
  recommendedLoan: LoanType;

  // Affordability
  maxHomePrice: number;
  frontEndDTI: number;        // % of gross income to housing
  backEndDTI: number;         // % of gross income to all debts
  dtiStatus: "excellent" | "good" | "caution" | "high";

  // Payment breakdown (monthly)
  monthlyPayment: number;
  principal: number;
  interest: number;
  taxes: number;
  insurance: number;
  pmi: number;
  hoa: number;

  // Savings analysis
  downPaymentNeeded: number;
  closingCosts: number;
  reserves: number;           // 3 months PITI
  totalCashNeeded: number;
  savingsGap: number;         // can be negative (surplus)
  monthsToReady: number;      // 0 if ready now

  // Rate
  interestRate: number;
  apr: number;

  // PMI
  pmiMonthly: number;
  pmiRemovalEquity: number;   // price at 20% equity
  pmiRemovalMonths: number;

  // Path to Purchase
  readinessScore: number;     // 0–100
  readinessStatus: "Ready Now" | "Almost Ready" | "Building Toward" | "Early Stage";
  topActions: string[];
}

const CREDIT_SCORES: Record<CreditBand, { min: number; label: string; rateAdder: number }> = {
  excellent: { min: 760, label: "760+", rateAdder: 0 },
  good:      { min: 700, label: "700–759", rateAdder: 0.25 },
  fair:      { min: 640, label: "640–699", rateAdder: 0.75 },
  poor:      { min: 580, label: "580–639", rateAdder: 1.5 },
};

// Approximate 30-yr fixed baseline (mid-2026 estimate)
const BASE_RATE = 6.5;
const CONFORMING_LIMIT = 766550;

function monthlyRate(annualRate: number) { return annualRate / 100 / 12; }

function calcPayment(principal: number, annualRate: number, years = 30) {
  const r = monthlyRate(annualRate);
  const n = years * 12;
  if (r === 0) return principal / n;
  return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

function pmiMonthlyCalc(loanAmount: number, homePrice: number): number {
  const ltv = loanAmount / homePrice;
  if (ltv <= 0.80) return 0;
  // PMI typically 0.5–1.5% of loan per year, higher for lower credit
  return Math.round((loanAmount * 0.008) / 12);
}

export function calcMortgage(inputs: FinancialInputs): MortgageResult {
  const monthlyIncome = inputs.annualIncome / 12;
  const rate = BASE_RATE + CREDIT_SCORES[inputs.creditBand].rateAdder;
  const apr = rate + 0.15;

  // ── Loan options ──
  const loanOptions: LoanOption[] = [
    {
      type: "conventional",
      label: "Conventional",
      minDown: 0.03,
      minCredit: 620,
      eligible: inputs.creditBand !== "poor",
      reason: inputs.creditBand === "poor" ? "Requires 620+ credit score" : undefined,
      highlight: "Most flexible — remove PMI at 20% equity",
    },
    {
      type: "fha",
      label: "FHA",
      minDown: 0.035,
      minCredit: 580,
      eligible: inputs.creditBand !== "poor" || CREDIT_SCORES[inputs.creditBand].min >= 580,
      reason: inputs.creditBand === "poor" && CREDIT_SCORES[inputs.creditBand].min < 580
        ? "Requires 580+ credit score" : undefined,
      highlight: "Best for first-time buyers with fair credit",
    },
    {
      type: "va",
      label: "VA Loan",
      minDown: 0,
      minCredit: 580,
      eligible: inputs.isVeteran,
      reason: !inputs.isVeteran ? "Available to veterans and active military" : undefined,
      highlight: "0% down, no PMI — best benefit for eligible buyers",
    },
    {
      type: "usda",
      label: "USDA",
      minDown: 0,
      minCredit: 640,
      eligible: inputs.isRural && inputs.creditBand !== "poor",
      reason: !inputs.isRural ? "For rural and select suburban areas" : inputs.creditBand === "poor" ? "Requires 640+ credit" : undefined,
      highlight: "0% down for eligible rural buyers",
    },
    {
      type: "jumbo",
      label: "Jumbo",
      minDown: 0.10,
      minCredit: 700,
      eligible: inputs.targetPrice > CONFORMING_LIMIT && (inputs.creditBand === "excellent" || inputs.creditBand === "good"),
      reason: inputs.targetPrice <= CONFORMING_LIMIT
        ? `Only for loans above $${(CONFORMING_LIMIT / 1000).toFixed(0)}K` : inputs.creditBand === "fair" || inputs.creditBand === "poor" ? "Requires 700+ credit" : undefined,
      highlight: "For high-value purchases above conforming limits",
    },
  ];

  // Pick recommended loan
  let recommendedLoan: LoanType = "conventional";
  if (inputs.isVeteran) recommendedLoan = "va";
  else if (inputs.isRural && loanOptions.find(l => l.type === "usda")?.eligible) recommendedLoan = "usda";
  else if (inputs.creditBand === "fair" || inputs.creditBand === "poor") recommendedLoan = "fha";
  else if (inputs.targetPrice > CONFORMING_LIMIT && loanOptions.find(l => l.type === "jumbo")?.eligible) recommendedLoan = "jumbo";
  const chosenLoan = loanOptions.find(l => l.type === inputs.loanType) ?? loanOptions.find(l => l.type === recommendedLoan)!;

  // ── Down payment ──
  const downPct = chosenLoan.minDown;
  const downPaymentNeeded = Math.round(inputs.targetPrice * downPct);
  const loanAmount = inputs.targetPrice - downPaymentNeeded;
  const closingCosts = Math.round(inputs.targetPrice * 0.025); // ~2.5%
  const monthlyTaxIns = Math.round((inputs.targetPrice * 0.013) / 12); // property tax + insurance
  const pmi = pmiMonthlyCalc(loanAmount, inputs.targetPrice);
  const principalInterest = calcPayment(loanAmount, rate);
  const totalMonthly = Math.round(principalInterest + monthlyTaxIns + pmi);
  const reserves = totalMonthly * 3;
  const totalCashNeeded = downPaymentNeeded + closingCosts + reserves;
  const savingsGap = totalCashNeeded - inputs.currentSavings;
  const monthsToReady = savingsGap > 0
    ? (inputs.monthlySavings > 0 ? Math.ceil(savingsGap / inputs.monthlySavings) : 999)
    : 0;

  // ── DTI ──
  const frontEndDTI = Math.round((totalMonthly / monthlyIncome) * 100);
  const backEndDTI = Math.round(((totalMonthly + inputs.monthlyDebts) / monthlyIncome) * 100);
  const dtiStatus = backEndDTI <= 28 ? "excellent" : backEndDTI <= 36 ? "good" : backEndDTI <= 43 ? "caution" : "high";

  // ── Max home price (back-end DTI 43% guideline) ──
  const maxHousingPayment = (monthlyIncome * 0.43) - inputs.monthlyDebts;
  const maxLoanEst = maxHousingPayment / monthlyRate(rate) * (1 - 1 / Math.pow(1 + monthlyRate(rate), 360));
  const maxHomePrice = Math.round(maxLoanEst / (1 - downPct));

  // ── PMI removal ──
  const pmiRemovalEquity = Math.round(inputs.targetPrice * 0.80);
  // months to reach 20% equity via principal paydown
  let balance = loanAmount;
  let pmiMonths = 0;
  for (let i = 0; i < 360; i++) {
    const interestCharge = balance * monthlyRate(rate);
    const principalPaid = principalInterest - interestCharge;
    balance -= principalPaid;
    if (balance <= inputs.targetPrice * 0.80) { pmiMonths = i + 1; break; }
  }

  // ── Readiness score ──
  let readiness = 0;
  if (savingsGap <= 0) readiness += 35;
  else if (savingsGap < totalCashNeeded * 0.25) readiness += 25;
  else if (savingsGap < totalCashNeeded * 0.5) readiness += 15;
  else readiness += 5;

  if (inputs.creditBand === "excellent") readiness += 30;
  else if (inputs.creditBand === "good") readiness += 22;
  else if (inputs.creditBand === "fair") readiness += 12;
  else readiness += 4;

  if (backEndDTI <= 36) readiness += 25;
  else if (backEndDTI <= 43) readiness += 15;
  else readiness += 5;

  if (inputs.monthlySavings > 0) readiness += 10;

  const readinessScore = Math.min(readiness, 100);
  const readinessStatus =
    readinessScore >= 80 ? "Ready Now" :
    readinessScore >= 60 ? "Almost Ready" :
    readinessScore >= 35 ? "Building Toward" : "Early Stage";

  // ── Top actions ──
  const topActions: string[] = [];
  if (inputs.creditBand === "poor" || inputs.creditBand === "fair")
    topActions.push("Raise credit score — each band saves $100–$300/mo on your payment");
  if (backEndDTI > 43)
    topActions.push("Pay down existing debts to improve DTI below 43%");
  if (savingsGap > 0)
    topActions.push(`Save $${savingsGap.toLocaleString()} more — ${monthsToReady} months at your current rate`);
  if (inputs.monthlyDebts > monthlyIncome * 0.15)
    topActions.push("Consider paying off high-interest debt before applying");
  if (!inputs.isVeteran && downPct < 0.20)
    topActions.push(`Plan for PMI removal — reach $${pmiRemovalEquity.toLocaleString()} in equity to cancel`);
  if (topActions.length === 0)
    topActions.push("Get pre-approved — you're financially ready to make offers");

  return {
    loanOptions,
    recommendedLoan,
    maxHomePrice,
    frontEndDTI,
    backEndDTI,
    dtiStatus,
    monthlyPayment: totalMonthly,
    principal: Math.round(principalInterest * 0.1),
    interest: Math.round(principalInterest * 0.9),
    taxes: Math.round(monthlyTaxIns * 0.65),
    insurance: Math.round(monthlyTaxIns * 0.35),
    pmi,
    hoa: 0,
    downPaymentNeeded,
    closingCosts,
    reserves,
    totalCashNeeded,
    savingsGap,
    monthsToReady,
    interestRate: rate,
    apr,
    pmiMonthly: pmi,
    pmiRemovalEquity,
    pmiRemovalMonths: pmiMonths,
    readinessScore,
    readinessStatus,
    topActions,
  };
}
