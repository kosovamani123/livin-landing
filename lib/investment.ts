import type { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export interface DealMetrics {
  // Income
  grossRentMonthly: number;
  grossRentAnnual: number;
  vacancyLoss: number;
  effectiveGrossIncome: number;
  // Expenses
  propertyTax: number;
  insurance: number;
  hoaDues: number;
  maintenance: number;
  propertyManagement: number;
  utilities: number;
  capEx: number;
  totalExpenses: number;
  expenseRatio: number;
  // NOI & Returns
  noi: number;
  capRate: number;
  cashOnCash: number;
  totalReturn: number;
  // Financing
  loanAmount: number;
  downPayment: number;
  downPaymentPct: number;
  monthlyMortgage: number;
  annualDebtService: number;
  // Cash flow
  monthlyCashFlow: number;
  annualCashFlow: number;
  cashFlowPerUnit: number;
  // DSCR
  dscr: number;
  dscrStatus: "Excellent" | "Good" | "Marginal" | "Below Threshold";
  // Valuation
  grossRentMultiplier: number;
  pricePerUnit: number;
  breakEvenOccupancy: number;
  paybackYears: number;
}

export interface DSCRScenario {
  label: string;
  rate: number;
  ltv: number;
  loanAmount: number;
  monthlyPayment: number;
  annualDebt: number;
  dscr: number;
  monthlyCashFlow: number;
  cashOnCash: number;
  qualifies: boolean;
  note: string;
}

export interface PortfolioProperty {
  id: string;
  address: string;
  city: string;
  state: string;
  purchasePrice: number;
  currentValue: number;
  monthlyRent: number;
  noi: number;
  capRate: number;
  cashFlow: number;
  equity: number;
  loanBalance: number;
  acquired: string;
}

export interface EmergingMarket {
  city: string;
  state: string;
  score: number; // 0–100
  populationGrowth: number; // % YoY
  jobGrowth: number;
  rentGrowth: number;
  priceAppreciation: number;
  medianRent: number;
  medianPrice: number;
  capRateAvg: number;
  inventoryMonths: number;
  netMigration: string; // "+12,000/yr"
  topEmployers: string[];
  catalysts: string[];
  risks: string[];
  investorGrade: "A" | "B+" | "B" | "C+";
}

export interface SensitivityRow {
  vacancyRate: number;
  capRate: number;
  cashOnCash: number;
  noi: number;
  dscr: number;
  cashFlow: number;
}

export interface InvestmentReport {
  property: Property;
  deal: DealMetrics;
  dscrScenarios: DSCRScenario[];
  sensitivity: SensitivityRow[];
  portfolio: PortfolioProperty[];
  emergingMarkets: EmergingMarket[];
  investmentGrade: "A" | "B+" | "B" | "C+" | "C";
  investmentSummary: string[];
  redFlags: string[];
}

// ── Deal Calculator ────────────────────────────────────────────────────────

export function calcDeal(p: Property, downPct = 0.25, interestRate = 7.0): DealMetrics {
  const price = p.price;
  const grossRentMonthly = p.rentEstimate ?? Math.round(price * 0.006);
  const grossRentAnnual = grossRentMonthly * 12;

  const vacancyRate = 0.07;
  const vacancyLoss = Math.round(grossRentAnnual * vacancyRate);
  const effectiveGrossIncome = grossRentAnnual - vacancyLoss;

  const propertyTax = Math.round(price * 0.012);
  const insurance = Math.round(price * 0.006);
  const hoaDues = (p.neighborhood.hoaFee ?? 0) * 12;
  const maintenance = Math.round(price * 0.01);
  const propertyManagement = Math.round(effectiveGrossIncome * 0.08);
  const utilities = 600;
  const capEx = Math.round(price * 0.005);
  const totalExpenses = propertyTax + insurance + hoaDues + maintenance + propertyManagement + utilities + capEx;
  const expenseRatio = Math.round((totalExpenses / effectiveGrossIncome) * 100);

  const noi = effectiveGrossIncome - totalExpenses;
  const capRate = Math.round((noi / price) * 10000) / 100;

  const downPayment = Math.round(price * downPct);
  const loanAmount = price - downPayment;
  const monthlyRate = interestRate / 100 / 12;
  const monthlyMortgage = Math.round(loanAmount * (monthlyRate / (1 - Math.pow(1 + monthlyRate, -360))));
  const annualDebtService = monthlyMortgage * 12;

  const annualCashFlow = noi - annualDebtService;
  const monthlyCashFlow = Math.round(annualCashFlow / 12);
  const cashOnCash = Math.round((annualCashFlow / downPayment) * 1000) / 10;
  const appreciationGain = Math.round(price * 0.05); // 5% annual
  const totalReturn = Math.round(((annualCashFlow + appreciationGain) / downPayment) * 1000) / 10;

  const dscr = Math.round((noi / annualDebtService) * 100) / 100;
  const dscrStatus: DealMetrics["dscrStatus"] =
    dscr >= 1.35 ? "Excellent" : dscr >= 1.20 ? "Good" : dscr >= 1.0 ? "Marginal" : "Below Threshold";

  const grossRentMultiplier = Math.round((price / grossRentAnnual) * 10) / 10;
  const breakEvenOccupancy = Math.round(((totalExpenses + annualDebtService) / grossRentAnnual) * 100);
  const paybackYears = annualCashFlow > 0 ? Math.round((downPayment / annualCashFlow) * 10) / 10 : 99;

  return {
    grossRentMonthly, grossRentAnnual, vacancyLoss, effectiveGrossIncome,
    propertyTax, insurance, hoaDues, maintenance, propertyManagement, utilities, capEx,
    totalExpenses, expenseRatio, noi, capRate, cashOnCash, totalReturn,
    loanAmount, downPayment, downPaymentPct: downPct * 100, monthlyMortgage, annualDebtService,
    monthlyCashFlow, annualCashFlow, cashFlowPerUnit: monthlyCashFlow,
    dscr, dscrStatus, grossRentMultiplier, pricePerUnit: price,
    breakEvenOccupancy, paybackYears,
  };
}

// ── DSCR Scenarios ────────────────────────────────────────────────────────

function calcPayment(loan: number, rate: number): number {
  const mr = rate / 100 / 12;
  return Math.round(loan * (mr / (1 - Math.pow(1 + mr, -360))));
}

export function buildDscrScenarios(p: Property, noi: number): DSCRScenario[] {
  const scenarios: { label: string; rate: number; ltv: number }[] = [
    { label: "Conventional 25% Down", rate: 7.0, ltv: 0.75 },
    { label: "DSCR Loan 20% Down", rate: 7.75, ltv: 0.80 },
    { label: "DSCR Loan 25% Down", rate: 7.375, ltv: 0.75 },
    { label: "Portfolio Loan", rate: 8.25, ltv: 0.70 },
    { label: "All-Cash Baseline", rate: 0, ltv: 0 },
  ];

  return scenarios.map(s => {
    const loanAmount = Math.round(p.price * s.ltv);
    const downPayment = p.price - loanAmount;
    const monthlyPayment = s.rate === 0 ? 0 : calcPayment(loanAmount, s.rate);
    const annualDebt = monthlyPayment * 12;
    const dscr = annualDebt === 0 ? 99 : Math.round((noi / annualDebt) * 100) / 100;
    const monthlyCashFlow = Math.round((noi - annualDebt) / 12);
    const cashOnCash = annualDebt === 0 ? Math.round((noi / p.price) * 1000) / 10
      : Math.round(((noi - annualDebt) / downPayment) * 1000) / 10;
    const qualifies = s.rate === 0 || dscr >= 1.0;

    const note = s.rate === 0
      ? "Best cash flow and cap rate metrics — opportunity cost of capital applies"
      : dscr >= 1.25 ? "Strong DSCR — most lenders will approve"
      : dscr >= 1.0 ? "Marginal — some DSCR lenders may require reserves"
      : "Below 1.0 DSCR — likely requires rate buydown or higher down payment";

    return {
      label: s.label, rate: s.rate, ltv: s.ltv * 100, loanAmount, monthlyPayment,
      annualDebt, dscr: s.rate === 0 ? Infinity : dscr, monthlyCashFlow, cashOnCash, qualifies, note,
    };
  });
}

// ── Sensitivity Table ─────────────────────────────────────────────────────

export function buildSensitivity(p: Property, baseDownPct = 0.25, baseRate = 7.0): SensitivityRow[] {
  return [0, 5, 10, 15, 20].map(vacPct => {
    const d = calcDeal(p, baseDownPct, baseRate);
    const adjVacancy = Math.round(d.grossRentAnnual * (vacPct / 100));
    const adjEGI = d.grossRentAnnual - adjVacancy;
    const adjNOI = adjEGI - d.totalExpenses;
    const adjCapRate = Math.round((adjNOI / p.price) * 10000) / 100;
    const adjCashFlow = Math.round((adjNOI - d.annualDebtService) / 12);
    const adjCOC = Math.round(((adjNOI - d.annualDebtService) / d.downPayment) * 1000) / 10;
    const adjDSCR = Math.round((adjNOI / d.annualDebtService) * 100) / 100;
    return { vacancyRate: vacPct, capRate: adjCapRate, cashOnCash: adjCOC, noi: adjNOI, dscr: adjDSCR, cashFlow: adjCashFlow };
  });
}

// ── Sample Portfolio ──────────────────────────────────────────────────────

export function buildPortfolio(p: Property): PortfolioProperty[] {
  return [
    { id: "pp1", address: "412 Cedar Ridge Ln", city: "Nashville", state: "TN", purchasePrice: 385000, currentValue: 441000, monthlyRent: 2650, noi: 21600, capRate: 5.6, cashFlow: 520, equity: 176000, loanBalance: 265000, acquired: "2022-03" },
    { id: "pp2", address: "2891 Maple Street", city: "Charlotte", state: "NC", purchasePrice: 298000, currentValue: 349000, monthlyRent: 2100, noi: 17400, capRate: 5.8, cashFlow: 380, equity: 142000, loanBalance: 207000, acquired: "2021-08" },
    { id: "pp3", address: "7740 Sunridge Blvd", city: "Denver", state: "CO", purchasePrice: 467000, currentValue: 512000, monthlyRent: 2900, noi: 23400, capRate: 5.0, cashFlow: 295, equity: 198000, loanBalance: 314000, acquired: "2023-01" },
    { id: p.id, address: p.address, city: p.city, state: p.state, purchasePrice: p.price, currentValue: Math.round(p.price * 1.05), monthlyRent: p.rentEstimate ?? Math.round(p.price * 0.006), noi: calcDeal(p).noi, capRate: calcDeal(p).capRate, cashFlow: calcDeal(p).monthlyCashFlow, equity: Math.round(p.price * 0.27), loanBalance: Math.round(p.price * 0.73), acquired: "Prospective" },
  ];
}

// ── Emerging Markets ──────────────────────────────────────────────────────

export const EMERGING_MARKETS: EmergingMarket[] = [
  {
    city: "Huntsville", state: "AL", score: 91, populationGrowth: 3.2, jobGrowth: 4.8, rentGrowth: 7.1, priceAppreciation: 9.4,
    medianRent: 1480, medianPrice: 312000, capRateAvg: 6.8, inventoryMonths: 1.4, netMigration: "+8,200/yr",
    topEmployers: ["Boeing", "NASA Marshall", "Lockheed Martin", "Redstone Arsenal"],
    catalysts: ["$1.8B Toyota Mazda plant", "SpaceX facility expansion", "Defense contractor growth"],
    risks: ["Single-industry concentration", "Limited public transit"], investorGrade: "A",
  },
  {
    city: "Columbus", state: "OH", score: 87, populationGrowth: 2.1, jobGrowth: 3.6, rentGrowth: 5.8, priceAppreciation: 6.9,
    medianRent: 1320, medianPrice: 289000, capRateAvg: 6.2, inventoryMonths: 1.8, netMigration: "+14,500/yr",
    topEmployers: ["Ohio State University", "Nationwide Insurance", "JPMorgan Chase", "Intel"],
    catalysts: ["$20B Intel fab campus", "Big Ten university anchor", "Growing tech scene"],
    risks: ["Weather-driven vacancy spikes", "Midwest price ceiling"], investorGrade: "A",
  },
  {
    city: "Greenville", state: "SC", score: 85, populationGrowth: 2.8, jobGrowth: 3.9, rentGrowth: 6.4, priceAppreciation: 8.1,
    medianRent: 1390, medianPrice: 295000, capRateAvg: 6.5, inventoryMonths: 1.6, netMigration: "+9,800/yr",
    topEmployers: ["BMW", "Michelin", "GE Power", "Prisma Health"],
    catalysts: ["BMW plant expansion", "No state income tax on manufacturing", "Downtown revitalization"],
    risks: ["Smaller metro limits tenant pool", "Limited MSA diversification"], investorGrade: "A",
  },
  {
    city: "San Antonio", state: "TX", score: 83, populationGrowth: 2.4, jobGrowth: 3.2, rentGrowth: 4.9, priceAppreciation: 5.7,
    medianRent: 1510, medianPrice: 298000, capRateAvg: 6.0, inventoryMonths: 2.1, netMigration: "+22,000/yr",
    topEmployers: ["USAA", "Joint Base San Antonio", "Valero Energy", "H-E-B"],
    catalysts: ["Military base stability", "Texas business climate", "Toyota manufacturing"],
    risks: ["Flood zone exposure (Edwards Aquifer)", "Rising property taxes"], investorGrade: "B+",
  },
  {
    city: "Memphis", state: "TN", score: 79, populationGrowth: 0.8, jobGrowth: 2.1, rentGrowth: 5.2, priceAppreciation: 4.8,
    medianRent: 1140, medianPrice: 189000, capRateAvg: 8.4, inventoryMonths: 2.4, netMigration: "+3,100/yr",
    topEmployers: ["FedEx", "St. Jude Children's Research", "AutoZone", "Shelby County Schools"],
    catalysts: ["FedEx global HQ", "Highest cap rates in Southeast", "Low entry price point"],
    risks: ["High crime in certain zip codes", "Tenant quality variance", "Slower appreciation"], investorGrade: "B+",
  },
  {
    city: "Indianapolis", state: "IN", score: 81, populationGrowth: 1.6, jobGrowth: 2.8, rentGrowth: 5.5, priceAppreciation: 5.9,
    medianRent: 1250, medianPrice: 245000, capRateAvg: 7.1, inventoryMonths: 1.9, netMigration: "+11,200/yr",
    topEmployers: ["Eli Lilly", "Salesforce", "Rolls-Royce", "Indiana University Health"],
    catalysts: ["Pharma/biotech boom", "Amazon distribution hub", "Low cost of living"],
    risks: ["No coastal growth premium", "Midwest weather"], investorGrade: "B+",
  },
  {
    city: "Boise", state: "ID", score: 78, populationGrowth: 3.6, jobGrowth: 4.1, rentGrowth: 3.8, priceAppreciation: 4.2,
    medianRent: 1620, medianPrice: 420000, capRateAvg: 4.8, inventoryMonths: 2.8, netMigration: "+14,000/yr",
    topEmployers: ["Micron Technology", "HP Inc.", "Saint Alphonsus", "Boise State University"],
    catalysts: ["Tech migration from CA", "No state inventory tax", "Outdoor lifestyle premium"],
    risks: ["Prices ran up in COVID — now correcting", "Cap rates compressed", "Water rights issues"], investorGrade: "B",
  },
  {
    city: "Kansas City", state: "MO", score: 76, populationGrowth: 1.2, jobGrowth: 2.4, rentGrowth: 4.6, priceAppreciation: 5.1,
    medianRent: 1180, medianPrice: 228000, capRateAvg: 7.3, inventoryMonths: 1.7, netMigration: "+7,400/yr",
    topEmployers: ["Cerner/Oracle", "H&R Block", "Hallmark", "Garmin"],
    catalysts: ["USDA HQ relocation", "Tech diversification", "Low inventory"],
    risks: ["Missouri vs Kansas border tension affects some submarkets", "Midwest ceiling"], investorGrade: "B+",
  },
];

// ── Investment Grade ──────────────────────────────────────────────────────

function gradeInvestment(deal: DealMetrics): InvestmentReport["investmentGrade"] {
  let score = 0;
  if (deal.capRate >= 7) score += 25;
  else if (deal.capRate >= 5.5) score += 15;
  else if (deal.capRate >= 4.5) score += 8;
  if (deal.cashOnCash >= 8) score += 25;
  else if (deal.cashOnCash >= 5) score += 15;
  else if (deal.cashOnCash >= 0) score += 5;
  if (deal.dscr >= 1.35) score += 20;
  else if (deal.dscr >= 1.2) score += 13;
  else if (deal.dscr >= 1.0) score += 5;
  if (deal.breakEvenOccupancy <= 70) score += 15;
  else if (deal.breakEvenOccupancy <= 80) score += 8;
  if (deal.grossRentMultiplier <= 12) score += 15;
  else if (deal.grossRentMultiplier <= 15) score += 8;
  if (score >= 80) return "A";
  if (score >= 65) return "B+";
  if (score >= 50) return "B";
  if (score >= 35) return "C+";
  return "C";
}

// ── Main Report ───────────────────────────────────────────────────────────

export function generateInvestmentReport(p: Property): InvestmentReport {
  const deal = calcDeal(p);
  const dscrScenarios = buildDscrScenarios(p, deal.noi);
  const sensitivity = buildSensitivity(p);
  const portfolio = buildPortfolio(p);
  const investmentGrade = gradeInvestment(deal);

  const investmentSummary: string[] = [];
  if (deal.capRate >= 6) investmentSummary.push(`Strong ${deal.capRate}% cap rate — above the national SFR average of 5.2%.`);
  else investmentSummary.push(`Cap rate of ${deal.capRate}% is below average — appreciation play more than cash flow.`);
  if (deal.monthlyCashFlow > 0) investmentSummary.push(`Positive cash flow of $${deal.monthlyCashFlow}/mo after all expenses and debt service.`);
  else investmentSummary.push(`Negative cash flow of $${Math.abs(deal.monthlyCashFlow)}/mo — requires cash reserves or rent increase.`);
  investmentSummary.push(`Break-even occupancy of ${deal.breakEvenOccupancy}% — need ${100 - deal.breakEvenOccupancy}% occupied to cover all costs.`);
  if (deal.dscr >= 1.25) investmentSummary.push(`DSCR of ${deal.dscr} qualifies for most DSCR loan products without income documentation.`);

  const redFlags: string[] = [];
  if (deal.capRate < 4.5) redFlags.push("Sub-4.5% cap rate — minimal margin of safety on expenses or vacancy");
  if (deal.dscr < 1.0) redFlags.push("DSCR below 1.0 — property does not cover its own debt from rental income");
  if (deal.breakEvenOccupancy > 85) redFlags.push("Break-even occupancy above 85% — limited buffer for vacancy");
  if ((p.neighborhood.hoaFee ?? 0) > 400) redFlags.push("High HOA dues compress NOI — verify special assessment history");
  if (p.neighborhood.floodRisk === "High") redFlags.push("Flood zone — mandatory flood insurance adds $1,500–$3,500/yr to expenses");

  return { property: p, deal, dscrScenarios, sensitivity, portfolio, emergingMarkets: EMERGING_MARKETS, investmentGrade, investmentSummary, redFlags };
}
