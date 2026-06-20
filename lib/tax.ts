import { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type FilingStatus = "Single" | "Married Filing Jointly" | "Head of Household";
export type OwnershipType = "Primary Residence" | "Investment" | "Second Home" | "Short-Term Rental";
export type DepreciationMethod = "Straight-Line" | "Bonus Depreciation" | "Cost Segregation";
export type ExchangeType = "1031 Like-Kind" | "1033 Involuntary" | "721 UPREIT";

export interface TaxBracket {
  rate: number;
  min: number;
  max: number | null;
}

export interface PropertyTaxDetail {
  assessedValue: number;
  effectiveRate: number;      // %
  annualTax: number;
  millageRate: number;
  exemptions: { name: string; savings: number }[];
  netAnnualTax: number;
  appealPotential: boolean;
  appealEstimatedSavings: number;
  nextReassessmentYear: number;
  stateRanking: string;       // e.g. "Top 10 highest"
}

export interface DepreciationSchedule {
  method: DepreciationMethod;
  landValue: number;
  improvementValue: number;
  usefulLife: number;         // years
  annualDeduction: number;
  year1Deduction: number;     // may differ (bonus)
  accumulatedYear5: number;
  accumulatedYear10: number;
  notes: string;
}

export interface TaxDeduction {
  name: string;
  category: "Mortgage" | "Property Tax" | "Depreciation" | "Operating Expense" | "Capital Improvement" | "Home Office" | "Special";
  annualAmount: number;
  ownership: OwnershipType[];
  requiresItemizing: boolean;
  notes: string;
}

export interface CapitalGainsAnalysis {
  purchasePrice: number;
  estimatedValueYear5: number;
  estimatedValueYear10: number;
  gainYear5: number;
  gainYear10: number;
  exclusionAvailable: number;   // Section 121 exclusion
  taxableGainYear5: number;
  taxableGainYear10: number;
  federalTaxYear5: number;
  federalTaxYear10: number;
  niitYear5: number;            // Net Investment Income Tax (3.8%)
  niitYear10: number;
  stateTaxYear5: number;
  stateTaxYear10: number;
  totalTaxYear5: number;
  totalTaxYear10: number;
  netProceedsYear5: number;
  netProceedsYear10: number;
  holdingStrategy: string;
}

export interface ExchangeScenario {
  type: ExchangeType;
  deferredTax: number;
  timeline: string;
  requirements: string[];
  bestFor: string;
  available: boolean;
  notes: string;
}

export interface WealthBuildingProjection {
  year: number;
  propertyValue: number;
  loanBalance: number;
  equity: number;
  cumulativeRentIncome: number;    // for investment
  cumulativeTaxSavings: number;
  netWorthContribution: number;
}

export interface QualifiedOpportunityZone {
  inZone: boolean;
  tractId: string | null;
  benefits: string[];
  holdRequirements: string;
  deferralAmount: number;
}

export interface TaxReport {
  property: Property;
  ownershipType: OwnershipType;
  propertyTax: PropertyTaxDetail;
  depreciation: DepreciationSchedule;
  deductions: TaxDeduction[];
  totalAnnualDeductions: number;
  estimatedAnnualTaxSavings: number;
  capitalGains: CapitalGainsAnalysis;
  exchangeScenarios: ExchangeScenario[];
  wealthProjection: WealthBuildingProjection[];
  opportunityZone: QualifiedOpportunityZone;
  aiInsights: string[];
  keyActions: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function pseudo(p: Property, offset = 0): number {
  const s = p.price + p.sqft + p.beds * 1000 + offset;
  return ((s * 9301 + 49297) % 233280) / 233280;
}

// ── State Tax Data ─────────────────────────────────────────────────────────

const STATE_TAX: Record<string, { propRate: number; capGainsRate: number; incomeTaxRate: number; hasExclusion: boolean; ranking: string }> = {
  TX: { propRate: 1.68, capGainsRate: 0, incomeTaxRate: 0, hasExclusion: true, ranking: "Top 5 highest property tax" },
  TN: { propRate: 0.64, capGainsRate: 0, incomeTaxRate: 0, hasExclusion: true, ranking: "Below average property tax" },
  CO: { propRate: 0.51, capGainsRate: 4.4, incomeTaxRate: 4.4, hasExclusion: true, ranking: "Low property tax" },
  FL: { propRate: 0.83, capGainsRate: 0, incomeTaxRate: 0, hasExclusion: true, ranking: "Below average property tax" },
  NC: { propRate: 0.78, capGainsRate: 4.75, incomeTaxRate: 4.75, hasExclusion: true, ranking: "Average property tax" },
  GA: { propRate: 0.83, capGainsRate: 5.39, incomeTaxRate: 5.39, hasExclusion: true, ranking: "Below average property tax" },
  NV: { propRate: 0.55, capGainsRate: 0, incomeTaxRate: 0, hasExclusion: true, ranking: "Low property tax" },
  MN: { propRate: 1.02, capGainsRate: 9.85, incomeTaxRate: 9.85, hasExclusion: true, ranking: "Average property tax" },
  AZ: { propRate: 0.62, capGainsRate: 2.5, incomeTaxRate: 2.5, hasExclusion: true, ranking: "Low property tax" },
  CA: { propRate: 0.71, capGainsRate: 13.3, incomeTaxRate: 13.3, hasExclusion: true, ranking: "Below average property tax (Prop 13 protected)" },
  WA: { propRate: 0.92, capGainsRate: 7.0, incomeTaxRate: 0, hasExclusion: true, ranking: "Average property tax" },
};

const DEFAULT_STATE_TAX = { propRate: 1.07, capGainsRate: 5.0, incomeTaxRate: 5.0, hasExclusion: true, ranking: "Average property tax" };

// ── Property Tax ──────────────────────────────────────────────────────────

function buildPropertyTax(p: Property): PropertyTaxDetail {
  const st = STATE_TAX[p.state] ?? DEFAULT_STATE_TAX;
  const assessedValue = Math.round(p.price * (0.85 + pseudo(p, 10) * 0.25));
  const annualTax = Math.round(assessedValue * st.propRate / 100);
  const millage = +(st.propRate * 10).toFixed(1);

  const exemptions: { name: string; savings: number }[] = [];
  if (pseudo(p, 20) > 0.4) exemptions.push({ name: "Homestead Exemption", savings: Math.round(annualTax * 0.15) });
  if (pseudo(p, 25) > 0.7) exemptions.push({ name: "Senior / Over-65 Exemption", savings: Math.round(annualTax * 0.10) });
  if (p.state === "TX") exemptions.push({ name: "Texas Homestead Cap (10%/yr)", savings: Math.round(annualTax * 0.05) });
  if (p.state === "FL") exemptions.push({ name: "Florida Save Our Homes Cap", savings: Math.round(annualTax * 0.08) });

  const totalExemptions = exemptions.reduce((s, e) => s + e.savings, 0);
  const appealPotential = pseudo(p, 30) > 0.55;

  return {
    assessedValue,
    effectiveRate: st.propRate,
    annualTax,
    millageRate: millage,
    exemptions,
    netAnnualTax: Math.max(0, annualTax - totalExemptions),
    appealPotential,
    appealEstimatedSavings: appealPotential ? Math.round(annualTax * 0.12) : 0,
    nextReassessmentYear: 2025 + Math.round(pseudo(p, 35) * 3),
    stateRanking: st.ranking,
  };
}

// ── Depreciation ──────────────────────────────────────────────────────────

function buildDepreciation(p: Property, ownershipType: OwnershipType): DepreciationSchedule {
  if (ownershipType === "Primary Residence") {
    return {
      method: "Straight-Line",
      landValue: 0,
      improvementValue: 0,
      usefulLife: 27.5,
      annualDeduction: 0,
      year1Deduction: 0,
      accumulatedYear5: 0,
      accumulatedYear10: 0,
      notes: "Primary residences do not qualify for depreciation deductions.",
    };
  }

  const landPct = p.state === "CA" || p.state === "NY" ? 0.30 : 0.20;
  const landValue = Math.round(p.price * landPct);
  const improvementValue = p.price - landValue;
  const annualDeduction = Math.round(improvementValue / 27.5);
  const costSegBonus = Math.round(improvementValue * 0.12);  // ~12% accelerated via cost seg

  return {
    method: "Straight-Line",
    landValue,
    improvementValue,
    usefulLife: 27.5,
    annualDeduction,
    year1Deduction: annualDeduction,
    accumulatedYear5: annualDeduction * 5,
    accumulatedYear10: annualDeduction * 10,
    notes: `Residential rental property depreciates over 27.5 years. Land value ($${landValue.toLocaleString()}) is not depreciable. Cost segregation study could accelerate ~$${costSegBonus.toLocaleString()} in Year 1 via bonus depreciation on qualifying components.`,
  };
}

// ── Deductions ────────────────────────────────────────────────────────────

function buildDeductions(p: Property, ownershipType: OwnershipType, propTax: PropertyTaxDetail): TaxDeduction[] {
  const annualRent = (p.rentEstimate ?? Math.round(p.price * 0.006)) * 12;
  const loanAmt = p.price * 0.80;
  const monthlyRate = 7.0 / 100 / 12;
  const n = 360;
  const payment = loanAmt * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
  const annualInterest = Math.round(payment * 12 * 0.92); // ~92% of early payments is interest

  const all: TaxDeduction[] = [
    {
      name: "Mortgage Interest Deduction",
      category: "Mortgage",
      annualAmount: annualInterest,
      ownership: ["Primary Residence", "Second Home", "Investment", "Short-Term Rental"],
      requiresItemizing: true,
      notes: "Deductible on up to $750K of acquisition debt (post-2017). Investment property: fully deductible with no cap.",
    },
    {
      name: "Property Tax Deduction (SALT)",
      category: "Property Tax",
      annualAmount: Math.min(propTax.netAnnualTax, ownershipType === "Investment" ? propTax.netAnnualTax : 10000),
      ownership: ["Primary Residence", "Second Home", "Investment", "Short-Term Rental"],
      requiresItemizing: ownershipType !== "Investment",
      notes: ownershipType === "Investment"
        ? "Fully deductible as business expense on Schedule E — no SALT cap applies."
        : "SALT deduction capped at $10,000/yr for primary/second homes (post-2017 TCJA).",
    },
    {
      name: "Depreciation (27.5-year straight-line)",
      category: "Depreciation",
      annualAmount: buildDepreciation(p, ownershipType).annualDeduction,
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "Non-cash deduction that offsets rental income. Subject to depreciation recapture (25%) at sale.",
    },
    {
      name: "Property Management Fees",
      category: "Operating Expense",
      annualAmount: Math.round(annualRent * 0.09),
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "8–10% PM fee is fully deductible as ordinary business expense.",
    },
    {
      name: "Repairs & Maintenance",
      category: "Operating Expense",
      annualAmount: Math.round(p.price * 0.01),
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "Repairs (not improvements) are fully deductible in the year incurred. Document with receipts.",
    },
    {
      name: "Insurance Premiums",
      category: "Operating Expense",
      annualAmount: Math.round(p.price * 0.004),
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "Landlord insurance, flood, and umbrella policies are deductible for rental properties.",
    },
    {
      name: "Home Office Deduction",
      category: "Home Office",
      annualAmount: Math.round(p.sqft * 0.05 * 5),   // ~5% of home as office × $5/sqft simplified
      ownership: ["Primary Residence"],
      requiresItemizing: false,
      notes: "Simplified method: $5/sqft up to 300 sqft. Regular & exclusive use required. Self-employed only.",
    },
    {
      name: "Points Paid on Purchase",
      category: "Mortgage",
      annualAmount: Math.round(p.price * 0.01),   // 1 point
      ownership: ["Primary Residence", "Investment", "Short-Term Rental"],
      requiresItemizing: true,
      notes: "Points paid to reduce mortgage rate are deductible. Primary: deduct in full year paid. Investment: amortize over loan term.",
    },
    {
      name: "Travel to Rental Property",
      category: "Operating Expense",
      annualAmount: 1200,
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "Mileage or actual costs to manage/inspect rental. Keep detailed mileage log.",
    },
    {
      name: "Professional Services (CPA, Legal)",
      category: "Operating Expense",
      annualAmount: 1500,
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "Tax preparation, legal fees, and financial planning related to rental are deductible.",
    },
    {
      name: "Section 179 / Bonus Depreciation (Appliances)",
      category: "Special",
      annualAmount: Math.round(p.beds * 800),
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "Appliances and personal property (< 20-year life) can often be expensed immediately vs depreciated.",
    },
    {
      name: "Qualified Business Income (QBI) Deduction",
      category: "Special",
      annualAmount: Math.round(annualRent * 0.20 * 0.5),  // 20% of QBI if qualifies
      ownership: ["Investment", "Short-Term Rental"],
      requiresItemizing: false,
      notes: "If rental rises to level of trade or business (>250 hrs/yr), may qualify for 20% QBI deduction (Sec. 199A). Consult CPA.",
    },
  ];

  return all.filter(d => d.ownership.includes(ownershipType));
}

// ── Capital Gains ─────────────────────────────────────────────────────────

function buildCapitalGains(p: Property, ownershipType: OwnershipType): CapitalGainsAnalysis {
  const st = STATE_TAX[p.state] ?? DEFAULT_STATE_TAX;
  const appreciation = 0.045;  // 4.5% annual
  const v5 = Math.round(p.price * Math.pow(1 + appreciation, 5));
  const v10 = Math.round(p.price * Math.pow(1 + appreciation, 10));
  const g5 = v5 - p.price;
  const g10 = v10 - p.price;

  const exclusion = ownershipType === "Primary Residence" ? 500000 : 0;  // MFJ; Single = 250k
  const taxable5 = Math.max(0, g5 - exclusion);
  const taxable10 = Math.max(0, g10 - exclusion);

  const ltcgRate = 0.20;  // highest bracket
  const niit = 0.038;
  const stateRate = st.capGainsRate / 100;

  const fed5 = Math.round(taxable5 * ltcgRate);
  const fed10 = Math.round(taxable10 * ltcgRate);
  const niit5 = ownershipType !== "Primary Residence" ? Math.round(taxable5 * niit) : 0;
  const niit10 = ownershipType !== "Primary Residence" ? Math.round(taxable10 * niit) : 0;
  const state5 = Math.round(taxable5 * stateRate);
  const state10 = Math.round(taxable10 * stateRate);
  const total5 = fed5 + niit5 + state5;
  const total10 = fed10 + niit10 + state10;

  const holdingStrategy = ownershipType === "Primary Residence"
    ? "Hold 2+ years to qualify for $250K/$500K Section 121 exclusion. Married filing jointly can exclude up to $500K of gain."
    : taxable5 > 100000
    ? "Consider 1031 exchange to defer capital gains and redeploy equity into larger portfolio. Consult a Qualified Intermediary."
    : "Hold 1+ year for long-term capital gains rates (0/15/20%). Short-term gains taxed as ordinary income.";

  return {
    purchasePrice: p.price,
    estimatedValueYear5: v5,
    estimatedValueYear10: v10,
    gainYear5: g5,
    gainYear10: g10,
    exclusionAvailable: exclusion,
    taxableGainYear5: taxable5,
    taxableGainYear10: taxable10,
    federalTaxYear5: fed5,
    federalTaxYear10: fed10,
    niitYear5: niit5,
    niitYear10: niit10,
    stateTaxYear5: state5,
    stateTaxYear10: state10,
    totalTaxYear5: total5,
    totalTaxYear10: total10,
    netProceedsYear5: v5 - total5,
    netProceedsYear10: v10 - total10,
    holdingStrategy,
  };
}

// ── 1031 Exchange Scenarios ────────────────────────────────────────────────

function buildExchanges(p: Property, cg: CapitalGainsAnalysis, ownershipType: OwnershipType): ExchangeScenario[] {
  const isInvestment = ownershipType === "Investment" || ownershipType === "Short-Term Rental";
  return [
    {
      type: "1031 Like-Kind",
      deferredTax: cg.totalTaxYear10,
      timeline: "45-day ID + 180-day close",
      requirements: [
        "Must identify replacement property within 45 days of sale",
        "Must close on replacement within 180 days",
        "Must use a Qualified Intermediary (QI) — cannot touch funds",
        "Must trade equal or up in value and equity",
        "Must be held for investment or business use (not primary residence)",
      ],
      bestFor: "Investors wanting to defer gains and scale portfolio",
      available: isInvestment,
      notes: `Deferring $${cg.totalTaxYear10.toLocaleString()} in taxes allows full reinvestment of equity into replacement property. The deferred tax becomes the basis reduction in the new property.`,
    },
    {
      type: "1033 Involuntary",
      deferredTax: cg.totalTaxYear10,
      timeline: "2–3 years from conversion event",
      requirements: [
        "Triggered by involuntary conversion (condemnation, casualty, theft)",
        "2-year replacement period (3 years for condemned business property)",
        "Replacement property must be similar or related in use",
        "Must reinvest all or more of the converted amount",
      ],
      bestFor: "Properties condemned, damaged by natural disaster, or taken by eminent domain",
      available: isInvestment,
      notes: "Less common than 1031 — only available when property is involuntarily converted. Provides more flexibility in replacement timeline.",
    },
    {
      type: "721 UPREIT",
      deferredTax: cg.totalTaxYear10,
      timeline: "Immediate upon contribution",
      requirements: [
        "Must contribute property to a Real Estate Investment Trust (REIT) Operating Partnership",
        "Receive Operating Partnership (OP) units in exchange — not cash",
        "OP units can be converted to REIT shares (triggering gain) over time",
        "Property must be investment-grade and accepted by REIT",
      ],
      bestFor: "Owners wanting liquidity, diversification, and estate planning benefits",
      available: isInvestment && p.price >= 1_000_000,
      notes: `Contributes property to REIT OP, deferring gain indefinitely. OP units can provide regular distributions. At death, heirs receive stepped-up basis — potentially eliminating deferred tax entirely.`,
    },
  ];
}

// ── Wealth Projection ─────────────────────────────────────────────────────

function buildWealthProjection(p: Property, ownershipType: OwnershipType, deductions: TaxDeduction[]): WealthBuildingProjection[] {
  const appreciation = 0.045;
  const rentGrowth = 0.04;
  const monthlyRent = p.rentEstimate ?? Math.round(p.price * 0.006);
  const loanAmt = p.price * 0.75;
  const monthlyRate = 7.25 / 100 / 12;
  const n = 360;
  const payment = loanAmt * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
  const totalDeductions = deductions.reduce((s, d) => s + d.annualAmount, 0);
  const taxSavingsPerYear = Math.round(totalDeductions * 0.28); // ~28% effective rate

  return Array.from({ length: 10 }, (_, i) => {
    const year = i + 1;
    const propertyValue = Math.round(p.price * Math.pow(1 + appreciation, year));
    // Remaining loan balance
    const loanBalance = Math.round(loanAmt * (Math.pow(1 + monthlyRate, n) - Math.pow(1 + monthlyRate, year * 12)) / (Math.pow(1 + monthlyRate, n) - 1));
    const equity = propertyValue - loanBalance;
    const annualRent = ownershipType !== "Primary Residence" ? Math.round(monthlyRent * 12 * Math.pow(1 + rentGrowth, year)) : 0;
    const cumulativeRent = ownershipType !== "Primary Residence" ? Array.from({ length: year }, (_, j) => Math.round(monthlyRent * 12 * Math.pow(1 + rentGrowth, j + 1))).reduce((s, r) => s + r, 0) : 0;
    return {
      year,
      propertyValue,
      loanBalance,
      equity,
      cumulativeRentIncome: cumulativeRent,
      cumulativeTaxSavings: taxSavingsPerYear * year,
      netWorthContribution: equity + cumulativeRent + taxSavingsPerYear * year,
    };
  });
}

// ── Opportunity Zone ──────────────────────────────────────────────────────

function buildOZone(p: Property): QualifiedOpportunityZone {
  const inZone = pseudo(p, 500) > 0.75;  // ~25% of properties
  return {
    inZone,
    tractId: inZone ? `${p.state}-${Math.round(pseudo(p, 505) * 9000 + 1000)}.00` : null,
    benefits: inZone ? [
      "Defer capital gains tax on prior gains invested in QOZ Fund",
      "Step up in basis after 5 years (10%) and 7 years (15%)",
      "Gains from QOZ investment excluded from tax if held 10+ years",
      "No capital gains tax on appreciation within the Opportunity Zone Fund",
    ] : [],
    holdRequirements: "5 years for basis step-up; 10 years for full gain exclusion",
    deferralAmount: inZone ? Math.round(p.price * 0.20) : 0,
  };
}

// ── Insights & Actions ────────────────────────────────────────────────────

function buildInsights(p: Property, report: Partial<TaxReport>): string[] {
  const insights: string[] = [];
  const totalDed = report.totalAnnualDeductions ?? 0;
  const savings = report.estimatedAnnualTaxSavings ?? 0;

  if (savings > 5000) insights.push(`Est. $${savings.toLocaleString()} in annual federal/state tax savings — equivalent to a ${(savings / (p.price * 0.06) * 100).toFixed(0)}% improvement in effective yield.`);
  if (report.ownershipType === "Investment" && (report.depreciation?.annualDeduction ?? 0) > 0) {
    insights.push(`$${report.depreciation!.annualDeduction.toLocaleString()} annual depreciation deduction is a non-cash expense that offsets rental income — your most powerful real estate tax benefit.`);
  }
  if (report.capitalGains?.exclusionAvailable && report.capitalGains.exclusionAvailable >= 250000) {
    insights.push("Section 121 primary residence exclusion can shield up to $500K of gain (MFJ) — one of the largest tax-free wealth events available to individuals.");
  }
  if (report.propertyTax?.appealPotential) {
    insights.push(`Property tax appeal potential identified — estimated $${report.propertyTax.appealEstimatedSavings.toLocaleString()} annual savings. Appeals succeed ~40–60% of the time with comparable support.`);
  }
  return insights.slice(0, 4);
}

function buildKeyActions(p: Property, report: Partial<TaxReport>): string[] {
  const actions: string[] = [];
  if (report.ownershipType === "Investment") {
    actions.push("Order a cost segregation study — typically $5K–15K cost, can accelerate $30K–150K+ of depreciation into Year 1 via bonus depreciation.");
    actions.push("Set up a separate LLC or entity for liability protection and cleaner bookkeeping for Schedule E.");
  }
  if (report.propertyTax?.appealPotential) {
    actions.push(`File a property tax appeal before ${report.propertyTax.nextReassessmentYear} reassessment — a local tax attorney or assessment consultant typically charges 25–40% of first-year savings only.`);
  }
  if (report.ownershipType === "Primary Residence") {
    actions.push("Track all capital improvements (kitchen, roof, addition) — these increase your cost basis and reduce future taxable gain at sale.");
    actions.push("Keep records to document 2-of-5-year occupancy rule for Section 121 exclusion eligibility.");
  }
  if ((report.capitalGains?.totalTaxYear10 ?? 0) > 50000) {
    actions.push("Consult a Qualified Intermediary about 1031 exchange strategy before listing — funds cannot be touched once property closes.");
  }
  actions.push("Work with a CPA who specializes in real estate — a good real estate CPA saves 3–10× their fee through proactive planning.");
  return actions.slice(0, 5);
}

// ── Main Export ────────────────────────────────────────────────────────────

export function generateTaxReport(p: Property): TaxReport {
  const ownershipType: OwnershipType = pseudo(p, 1) > 0.5 ? "Investment" : "Primary Residence";
  const propertyTax = buildPropertyTax(p);
  const depreciation = buildDepreciation(p, ownershipType);
  const deductions = buildDeductions(p, ownershipType, propertyTax);
  const totalAnnualDeductions = deductions.reduce((s, d) => s + d.annualAmount, 0);
  const estimatedAnnualTaxSavings = Math.round(totalAnnualDeductions * 0.28);
  const capitalGains = buildCapitalGains(p, ownershipType);
  const exchangeScenarios = buildExchanges(p, capitalGains, ownershipType);
  const wealthProjection = buildWealthProjection(p, ownershipType, deductions);
  const opportunityZone = buildOZone(p);

  const partial: Partial<TaxReport> = {
    property: p, ownershipType, propertyTax, depreciation,
    deductions, totalAnnualDeductions, estimatedAnnualTaxSavings,
    capitalGains, exchangeScenarios, wealthProjection, opportunityZone,
  };

  return {
    ...partial as TaxReport,
    aiInsights: buildInsights(p, partial),
    keyActions: buildKeyActions(p, partial),
  };
}
