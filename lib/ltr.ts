import { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type LeaseType = "Month-to-Month" | "6-Month" | "12-Month" | "24-Month";
export type TenantTier = "Premium" | "Standard" | "Value";
export type VacancyRisk = "Low" | "Moderate" | "High";
export type MaintenanceCategory = "Appliances" | "HVAC" | "Plumbing" | "Electrical" | "Exterior" | "Interior" | "Landscaping";

export interface RentComparable {
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  rent: number;
  daysOnMarket: number;
  distance: string;
  leaseType: LeaseType;
  yearBuilt: number;
}

export interface TenantProfile {
  tier: TenantTier;
  minCreditScore: number;
  minIncomeMultiple: number;    // rent × X
  maxDTI: number;               // debt-to-income %
  backgroundCheck: boolean;
  evictionCheck: boolean;
  referenceCheck: boolean;
  depositMultiple: number;      // months of rent
  description: string;
  approvalRate: string;         // "~25% of applicants"
}

export interface LTRExpense {
  category: string;
  annual: number;
  pctOfRent: number;
  notes: string;
}

export interface VacancyAnalysis {
  marketVacancyRate: number;    // %
  riskLevel: VacancyRisk;
  avgDaysToLease: number;
  annualVacancyLoss: number;
  turnoverCost: number;
  turnoverFrequencyYears: number;
  annualizedTurnoverCost: number;
  tips: string[];
}

export interface RentGrowthProjection {
  year: number;
  rent: number;
  annualRent: number;
  cumulativeGrowth: number;    // %
  noi: number;
}

export interface LeaseScenario {
  type: LeaseType;
  monthlyRent: number;
  annualRent: number;
  stabilityScore: number;      // 1–10
  flexibilityScore: number;    // 1–10
  premiumDiscount: number;     // % vs 12-month baseline
  bestFor: string;
  notes: string;
}

export interface PropertyManagementOption {
  name: string;
  fee: string;               // e.g. "8–10% of rent"
  feePct: number;
  leaseUpFee: string;
  maintenanceMgmt: boolean;
  tenantScreening: boolean;
  onlinePortal: boolean;
  monthlyFee: number;
  pros: string[];
  cons: string[];
}

export interface LTRReport {
  property: Property;
  marketRent: number;
  rentRangeMin: number;
  rentRangeMax: number;
  rentPerSqft: number;
  comparables: RentComparable[];
  tenantProfiles: TenantProfile[];
  expenses: LTRExpense[];
  totalExpenses: number;
  grossYield: number;         // %
  netYield: number;           // %
  noi: number;
  cashFlow: number;           // after debt service
  cashOnCash: number;         // %
  vacancyAnalysis: VacancyAnalysis;
  rentGrowth: RentGrowthProjection[];
  leaseScenarios: LeaseScenario[];
  pmOptions: PropertyManagementOption[];
  aiInsights: string[];
  redFlags: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function pseudo(p: Property, offset = 0): number {
  const s = p.price + p.sqft + p.beds * 1000 + offset;
  return ((s * 9301 + 49297) % 233280) / 233280;
}

// ── Market Rent ────────────────────────────────────────────────────────────

function calcMarketRent(p: Property): { rent: number; min: number; max: number } {
  let base = p.price * 0.0055;

  // State market multipliers
  const mults: Record<string, number> = {
    TX: 1.05, TN: 1.08, CO: 1.12, FL: 1.10, NC: 1.02, GA: 0.98, NV: 1.07, MN: 1.00, AZ: 1.09, CA: 1.35, WA: 1.18,
  };
  base *= mults[p.state] ?? 1.0;

  // Property type
  if (p.type === "Multi-Family") base *= 0.88;
  if (p.type === "Condo") base *= 0.95;
  if (p.type === "Townhouse") base *= 0.97;

  // Quality signals
  if (p.neighborhood.schoolRating >= 8) base *= 1.06;
  if (p.neighborhood.walkScore >= 80) base *= 1.05;
  if (p.yearBuilt >= 2015) base *= 1.04;
  if ((p.neighborhood.hoaFee ?? 0) > 200) base *= 0.97; // HOA passed to tenant indirectly lowers net

  const rent = Math.round(base / 25) * 25;
  return {
    rent,
    min: Math.round(rent * 0.92 / 25) * 25,
    max: Math.round(rent * 1.12 / 25) * 25,
  };
}

// ── Comparables ────────────────────────────────────────────────────────────

const STREET_NAMES = ["Oak Ln", "Pine Ave", "Elm Blvd", "Maple St", "Cedar Dr", "Birch Ct", "Walnut Rd", "Spruce Way"];
const LEASE_TYPES: LeaseType[] = ["12-Month", "12-Month", "12-Month", "6-Month", "Month-to-Month"];

function buildComparables(p: Property, marketRent: number): RentComparable[] {
  return Array.from({ length: 6 }, (_, i) => {
    const r = pseudo(p, i * 300);
    const r2 = pseudo(p, i * 300 + 77);
    const beds = Math.max(1, p.beds + Math.round((r - 0.5) * 2));
    const baths = Math.max(1, p.baths + Math.round((r2 - 0.5)));
    const sqft = Math.round((p.sqft * (0.80 + r * 0.45)) / 50) * 50;
    const rent = Math.round(marketRent * (0.82 + r * 0.40) / 25) * 25;
    return {
      address: `${Math.round(100 + r * 9800)} ${STREET_NAMES[i % STREET_NAMES.length]}`,
      beds,
      baths,
      sqft,
      rent,
      daysOnMarket: Math.round(3 + r2 * 35),
      distance: `${(0.1 + r2 * 2.8).toFixed(1)} mi`,
      leaseType: LEASE_TYPES[Math.floor(r * LEASE_TYPES.length)],
      yearBuilt: Math.round(1975 + r * 50),
    };
  });
}

// ── Tenant Profiles ────────────────────────────────────────────────────────

function buildTenantProfiles(marketRent: number): TenantProfile[] {
  return [
    {
      tier: "Premium",
      minCreditScore: 720,
      minIncomeMultiple: 3.5,
      maxDTI: 28,
      backgroundCheck: true,
      evictionCheck: true,
      referenceCheck: true,
      depositMultiple: 2,
      description: "Top-tier screening: excellent credit, stable employment, pristine rental history. Minimizes risk, maximizes long-term tenancy.",
      approvalRate: "~15–20% of applicants",
    },
    {
      tier: "Standard",
      minCreditScore: 650,
      minIncomeMultiple: 3.0,
      maxDTI: 35,
      backgroundCheck: true,
      evictionCheck: true,
      referenceCheck: true,
      depositMultiple: 1.5,
      description: "Balanced approach: solid credit and income verification with criminal and eviction history checks. Best for most landlords.",
      approvalRate: "~30–40% of applicants",
    },
    {
      tier: "Value",
      minCreditScore: 580,
      minIncomeMultiple: 2.5,
      maxDTI: 43,
      backgroundCheck: true,
      evictionCheck: true,
      referenceCheck: false,
      depositMultiple: 2,
      description: "Broader pool with higher deposit requirement to offset risk. Suitable for markets with low applicant volume.",
      approvalRate: "~50–60% of applicants",
    },
  ];
}

// ── Expenses ───────────────────────────────────────────────────────────────

function buildExpenses(p: Property, annualRent: number): LTRExpense[] {
  const tax = p.price * 0.012;
  const insurance = p.price * 0.0035;
  const hoa = (p.neighborhood.hoaFee ?? 0) * 12;
  const maintenance = p.price * 0.01;
  const mgmt = annualRent * 0.09;
  const vacancy = annualRent * 0.07;
  const capEx = p.price * 0.005;
  const legal = 350;
  const landscaping = p.type === "Single Family" ? 1200 : 0;

  const items: LTRExpense[] = [
    { category: "Property Tax", annual: Math.round(tax), pctOfRent: Math.round((tax / annualRent) * 100 * 10) / 10, notes: "~1.2% of assessed value" },
    { category: "Insurance", annual: Math.round(insurance), pctOfRent: Math.round((insurance / annualRent) * 100 * 10) / 10, notes: "Landlord/dwelling policy — not homeowners" },
    { category: "Property Management (9%)", annual: Math.round(mgmt), pctOfRent: 9, notes: "Full-service PM. DIY saves this cost." },
    { category: "Vacancy Allowance (7%)", annual: Math.round(vacancy), pctOfRent: 7, notes: "1 month/yr average vacancy between tenants" },
    { category: "Maintenance & Repairs (1%)", annual: Math.round(maintenance), pctOfRent: Math.round((maintenance / annualRent) * 100 * 10) / 10, notes: "1% rule — higher for older properties" },
    { category: "CapEx Reserve (0.5%)", annual: Math.round(capEx), pctOfRent: Math.round((capEx / annualRent) * 100 * 10) / 10, notes: "Roof, HVAC, appliances replacement reserve" },
    { category: "Legal & Accounting", annual: legal, pctOfRent: Math.round((legal / annualRent) * 100 * 10) / 10, notes: "Lease prep, annual tax return, eviction reserve" },
  ];

  if (hoa > 0) {
    items.push({ category: "HOA Dues", annual: hoa, pctOfRent: Math.round((hoa / annualRent) * 100 * 10) / 10, notes: "Paid by landlord unless passed to tenant via lease" });
  }
  if (landscaping > 0) {
    items.push({ category: "Landscaping", annual: landscaping, pctOfRent: Math.round((landscaping / annualRent) * 100 * 10) / 10, notes: "Weekly lawn care — can be tenant's responsibility" });
  }

  return items;
}

// ── Vacancy Analysis ───────────────────────────────────────────────────────

function buildVacancyAnalysis(p: Property, monthlyRent: number): VacancyAnalysis {
  const stateRates: Record<string, number> = {
    TX: 6.2, TN: 5.8, CO: 5.5, FL: 6.8, NC: 6.0, GA: 7.2, NV: 6.5, MN: 4.8, AZ: 5.9, CA: 4.5, WA: 4.3,
  };
  const baseRate = stateRates[p.state] ?? 6.5;
  const adj = p.neighborhood.walkScore >= 80 ? -1 : p.neighborhood.walkScore <= 50 ? 1 : 0;
  const rate = Math.max(3, baseRate + adj);
  const risk: VacancyRisk = rate < 5 ? "Low" : rate < 7 ? "Moderate" : "High";
  const daysToLease = Math.round(rate * 3 + 5);

  const turnoverFreq = p.neighborhood.schoolRating >= 7 ? 2.8 : 2.2;
  const turnoverCost = Math.round(monthlyRent * 1.5 + 800); // cleaning, paint, minor repairs

  return {
    marketVacancyRate: +rate.toFixed(1),
    riskLevel: risk,
    avgDaysToLease: daysToLease,
    annualVacancyLoss: Math.round(monthlyRent * 12 * rate / 100),
    turnoverCost,
    turnoverFrequencyYears: +turnoverFreq.toFixed(1),
    annualizedTurnoverCost: Math.round(turnoverCost / turnoverFreq),
    tips: [
      "Price within 2% of market rent — overpricing by 5% increases vacancy by 20+ days",
      "Offer 1-month free rent instead of discounting — preserves rental comp value",
      `Respond to inquiries within ${risk === "Low" ? "2 hours" : "1 hour"} — top tenants go fast`,
      "Virtual tours increase qualified applications by 30–50%",
      "Renew tenants early — offer 3–5% increase at 60-day notice to retain good tenants",
    ],
  };
}

// ── Rent Growth Projections ────────────────────────────────────────────────

function buildRentGrowth(p: Property, startRent: number, expenses: LTRExpense[]): RentGrowthProjection[] {
  const growthRates: Record<string, number> = {
    TX: 4.2, TN: 5.1, CO: 3.8, FL: 4.6, NC: 4.0, GA: 3.9, NV: 4.4, MN: 3.2, AZ: 5.3, CA: 3.5, WA: 4.0,
  };
  const annualGrowth = (growthRates[p.state] ?? 3.8) / 100;
  const baseExpenses = expenses.reduce((s, e) => s + e.annual, 0);

  return Array.from({ length: 10 }, (_, i) => {
    const year = i + 1;
    const rent = Math.round((startRent * Math.pow(1 + annualGrowth, i)) / 25) * 25;
    const annualRent = rent * 12;
    const expenseGrowth = Math.pow(1.025, i); // expenses grow at 2.5%/yr
    const totalExp = Math.round(baseExpenses * expenseGrowth);
    return {
      year,
      rent,
      annualRent,
      cumulativeGrowth: Math.round((rent / startRent - 1) * 100 * 10) / 10,
      noi: annualRent - totalExp,
    };
  });
}

// ── Lease Scenarios ────────────────────────────────────────────────────────

function buildLeaseScenarios(baseRent: number): LeaseScenario[] {
  return [
    {
      type: "Month-to-Month",
      monthlyRent: Math.round(baseRent * 1.12 / 25) * 25,
      annualRent: Math.round(baseRent * 1.12 / 25) * 25 * 12,
      stabilityScore: 3,
      flexibilityScore: 10,
      premiumDiscount: 12,
      bestFor: "Owners who may sell or move in within 1–2 years",
      notes: "Highest rent per month but lowest predictability. Either party can terminate with 30 days notice.",
    },
    {
      type: "6-Month",
      monthlyRent: Math.round(baseRent * 1.05 / 25) * 25,
      annualRent: Math.round(baseRent * 1.05 / 25) * 25 * 12,
      stabilityScore: 5,
      flexibilityScore: 7,
      premiumDiscount: 5,
      bestFor: "Seasonal markets or tenants in transition (relocation, job change)",
      notes: "Commands a small premium. Allows rent reset every 6 months — useful in fast-appreciating markets.",
    },
    {
      type: "12-Month",
      monthlyRent: baseRent,
      annualRent: baseRent * 12,
      stabilityScore: 8,
      flexibilityScore: 5,
      premiumDiscount: 0,
      bestFor: "Most landlords — best balance of stability and rent optimization",
      notes: "Market standard. Annual renewal lets you adjust rent to market. Most tenants prefer this structure.",
    },
    {
      type: "24-Month",
      monthlyRent: Math.round(baseRent * 0.96 / 25) * 25,
      annualRent: Math.round(baseRent * 0.96 / 25) * 25 * 12,
      stabilityScore: 10,
      flexibilityScore: 2,
      premiumDiscount: -4,
      bestFor: "Investors prioritizing stability over rent maximization",
      notes: "Slight discount attracts quality long-term tenants. Eliminates turnover costs for 2 years.",
    },
  ];
}

// ── PM Options ─────────────────────────────────────────────────────────────

function buildPMOptions(monthlyRent: number): PropertyManagementOption[] {
  return [
    {
      name: "Full-Service Property Manager",
      fee: "8–10% of collected rent",
      feePct: 9,
      leaseUpFee: "50–100% of first month's rent",
      maintenanceMgmt: true,
      tenantScreening: true,
      onlinePortal: true,
      monthlyFee: Math.round(monthlyRent * 0.09),
      pros: ["Completely hands-off", "Handles tenant issues 24/7", "Licensed & insured", "Expertise in local landlord-tenant law"],
      cons: ["9% reduces cash flow", "Lease-up fees on every new tenant", "Variable quality by company", "Less control over tenant selection"],
    },
    {
      name: "Leasing-Only Service",
      fee: "One-time 50–75% of first month",
      feePct: 0,
      leaseUpFee: "50–75% of first month's rent",
      maintenanceMgmt: false,
      tenantScreening: true,
      onlinePortal: false,
      monthlyFee: 0,
      pros: ["Lower ongoing cost vs full PM", "Professional tenant placement", "Handles marketing & showings", "No monthly fee"],
      cons: ["You handle all management after placement", "No maintenance coordination", "Must handle renewals yourself", "Still need to manage day-to-day"],
    },
    {
      name: "DIY Self-Management",
      fee: "No management fee",
      feePct: 0,
      leaseUpFee: "~$200–400 (screening tools + listing)",
      maintenanceMgmt: false,
      tenantScreening: false,
      onlinePortal: false,
      monthlyFee: 0,
      pros: ["Maximum cash flow", "Direct tenant relationship", "Full control", `Saves ${Math.round(monthlyRent * 0.09)}/mo vs full PM`],
      cons: ["Time-intensive — 4–6 hrs/month", "Must know local landlord-tenant law", "On-call for maintenance emergencies", "Emotional difficulty with late rent/evictions"],
    },
    {
      name: "Tech-Enabled PM (e.g. Hemlane)",
      fee: "~3–6% or flat $50–150/mo",
      feePct: 4,
      leaseUpFee: "$299–499 per placement",
      maintenanceMgmt: true,
      tenantScreening: true,
      onlinePortal: true,
      monthlyFee: Math.round(monthlyRent * 0.04),
      pros: ["Lower fee than traditional PM", "Software automates rent collection", "Maintenance coordination included", "Best of DIY + professional"],
      cons: ["Newer category — fewer local relationships", "Still need to approve decisions", "Limited in some markets", "Less personal service"],
    },
  ];
}

// ── AI Insights ────────────────────────────────────────────────────────────

function buildInsights(p: Property, report: Partial<LTRReport>): string[] {
  const insights: string[] = [];
  const grossYield = report.grossYield ?? 0;
  const netYield = report.netYield ?? 0;

  if (grossYield >= 8) insights.push(`Strong ${grossYield}% gross yield — well above the 6% threshold for cash-flow positive LTR.`);
  else if (grossYield >= 6) insights.push(`Healthy ${grossYield}% gross yield. Most markets consider 6%+ a cash-flow positive rental.`);
  else insights.push(`Gross yield of ${grossYield}% is below 6% — appreciation market. Focus on rent growth and equity build.`);

  if (p.neighborhood.schoolRating >= 8) insights.push(`Top school rating (${p.neighborhood.schoolRating}/10) attracts long-term family tenants — expect lower turnover and above-market rents.`);
  if (p.yearBuilt >= 2010) insights.push(`Modern ${p.yearBuilt} build means lower near-term maintenance — deferred capital expenditures add to early-year cash flow.`);
  if (netYield >= 5) insights.push(`Net yield of ${netYield}% supports positive leverage — property earns more than typical financing cost.`);
  insights.push(`The 50% rule: operating expenses (excl. debt service) typically run 45–55% of gross rent for single-family. Use this as a quick sanity check.`);

  return insights.slice(0, 4);
}

function buildRedFlags(p: Property, report: Partial<LTRReport>): string[] {
  const flags: string[] = [];
  if ((report.grossYield ?? 0) < 5) flags.push("Gross yield below 5% — negative cash flow likely after financing. Appreciation-dependent investment.");
  if (p.neighborhood.crimeScore <= 4) flags.push(`Crime score ${p.neighborhood.crimeScore}/10 — may increase turnover, vacancy, and maintenance costs.`);
  if ((p.neighborhood.hoaFee ?? 0) > 300) flags.push(`High HOA ($${p.neighborhood.hoaFee}/mo) significantly reduces NOI — verify HOA allows rentals and consider in-lease pass-through.`);
  if (p.yearBuilt < 1980) flags.push(`Built ${p.yearBuilt} — older property may have deferred maintenance. Budget 1.5–2% of value annually for CapEx.`);
  return flags;
}

// ── Main export ────────────────────────────────────────────────────────────

export function generateLTRReport(p: Property): LTRReport {
  const { rent: marketRent, min: rentRangeMin, max: rentRangeMax } = calcMarketRent(p);
  const rentPerSqft = +((marketRent / p.sqft).toFixed(2));
  const annualRent = marketRent * 12;
  const grossYield = +((annualRent / p.price) * 100).toFixed(2);

  const comparables = buildComparables(p, marketRent);
  const tenantProfiles = buildTenantProfiles(marketRent);
  const expenses = buildExpenses(p, annualRent);
  const totalExpenses = expenses.reduce((s, e) => s + e.annual, 0);
  const noi = annualRent - totalExpenses;
  const netYield = +((noi / p.price) * 100).toFixed(2);

  // Debt service (25% down, 7.25%, 30yr)
  const down = p.price * 0.25;
  const loan = p.price * 0.75;
  const mr = 7.25 / 100 / 12;
  const n = 360;
  const monthlyMortgage = Math.round(loan * (mr * Math.pow(1 + mr, n)) / (Math.pow(1 + mr, n) - 1));
  const annualDebt = monthlyMortgage * 12;
  const cashFlow = noi - annualDebt;
  const cashOnCash = +((cashFlow / down) * 100).toFixed(2);

  const vacancyAnalysis = buildVacancyAnalysis(p, marketRent);
  const rentGrowth = buildRentGrowth(p, marketRent, expenses);
  const leaseScenarios = buildLeaseScenarios(marketRent);
  const pmOptions = buildPMOptions(marketRent);

  const partial = {
    property: p, marketRent, rentRangeMin, rentRangeMax, rentPerSqft,
    comparables, tenantProfiles, expenses, totalExpenses,
    grossYield, netYield, noi, cashFlow, cashOnCash,
    vacancyAnalysis, rentGrowth, leaseScenarios, pmOptions,
  };

  return {
    ...partial,
    aiInsights: buildInsights(p, partial),
    redFlags: buildRedFlags(p, partial),
  };
}
