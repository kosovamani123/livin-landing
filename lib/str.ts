import { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type STRPlatform = "Airbnb" | "VRBO" | "Booking.com" | "Direct";
export type STRRegStatus = "Permitted" | "Restricted" | "Prohibited" | "License Required" | "Pending Legislation";
export type SeasonName = "Peak" | "High" | "Shoulder" | "Low";

export interface SeasonWindow {
  name: SeasonName;
  months: string[];
  occupancy: number;    // pct
  adr: number;         // avg daily rate $
  color: string;
}

export interface PlatformProjection {
  platform: STRPlatform;
  annualRevenue: number;
  occupancy: number;
  adr: number;
  fees: number;        // platform fee pct
  netRevenue: number;
  pros: string[];
  cons: string[];
}

export interface STRExpense {
  category: string;
  annual: number;
  notes: string;
}

export interface STRComparable {
  nickname: string;
  bedrooms: number;
  distance: string;
  adr: number;
  occupancy: number;
  annualRevenue: number;
  rating: number;
  reviews: number;
  superhost: boolean;
}

export interface STRRegulation {
  city: string;
  state: string;
  status: STRRegStatus;
  permitRequired: boolean;
  permitCost: number;
  maxDaysPerYear: number | null;
  ownerOccupancyRequired: boolean;
  hotelTaxRate: number;    // pct
  inspectionRequired: boolean;
  notes: string;
  riskLevel: "Low" | "Medium" | "High" | "Very High";
}

export interface STRVsLTR {
  strGrossRevenue: number;
  strExpenses: number;
  strNOI: number;
  strCapRate: number;
  ltrGrossRevenue: number;
  ltrExpenses: number;
  ltrNOI: number;
  ltrCapRate: number;
  strPremium: number;      // $ delta vs LTR
  strPremiumPct: number;   // % delta
  recommendation: string;
  breakEvenOccupancy: number;
}

export interface STRReport {
  property: Property;
  baseADR: number;
  blendedOccupancy: number;
  annualGrossRevenue: number;
  annualNetRevenue: number;
  seasons: SeasonWindow[];
  platforms: PlatformProjection[];
  expenses: STRExpense[];
  totalExpenses: number;
  noi: number;
  capRate: number;
  cashOnCash: number;
  comparables: STRComparable[];
  regulation: STRRegulation;
  vsLTR: STRVsLTR;
  setupCosts: { item: string; cost: number }[];
  aiInsights: string[];
  riskFlags: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function seed(p: Property) {
  return p.price + p.sqft + p.beds * 1000 + p.baths * 500;
}

function pseudo(p: Property, offset = 0) {
  const s = seed(p) + offset;
  return ((s * 9301 + 49297) % 233280) / 233280;
}

// ── Regulations by state ───────────────────────────────────────────────────

const STATE_REGS: Record<string, Partial<STRRegulation>> = {
  TX: { status: "License Required", permitRequired: true, permitCost: 285, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 6, inspectionRequired: false, riskLevel: "Low", notes: "Texas is generally STR-friendly. Local hotel occupancy tax applies. Some cities (Austin) have stricter rules." },
  TN: { status: "Permitted", permitRequired: true, permitCost: 150, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 7, inspectionRequired: false, riskLevel: "Low", notes: "Nashville is a top STR market. Davidson County requires operator license and property registration." },
  FL: { status: "License Required", permitRequired: true, permitCost: 300, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 12, inspectionRequired: true, riskLevel: "Medium", notes: "Florida requires DBPR vacation rental license. High tourist tax rates. Some HOAs prohibit STRs." },
  CO: { status: "License Required", permitRequired: true, permitCost: 500, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 10.75, inspectionRequired: true, riskLevel: "Medium", notes: "Denver requires STR license and proof of primary residence. Mountain towns (Breckenridge, Aspen) have strict caps." },
  NC: { status: "Permitted", permitRequired: true, permitCost: 200, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 6.75, inspectionRequired: false, riskLevel: "Low", notes: "NC is generally permissive. Charlotte requires short-term rental registration." },
  GA: { status: "Permitted", permitRequired: true, permitCost: 175, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 8, inspectionRequired: false, riskLevel: "Low", notes: "Georgia preempts local STR bans. Atlanta requires occupational tax certificate." },
  NV: { status: "License Required", permitRequired: true, permitCost: 400, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 13.38, inspectionRequired: true, riskLevel: "Medium", notes: "Las Vegas STRs are heavily regulated. Henderson and North Las Vegas may prohibit residential STRs." },
  MN: { status: "Restricted", permitRequired: true, permitCost: 350, maxDaysPerYear: null, ownerOccupancyRequired: true, hotelTaxRate: 9.875, inspectionRequired: true, riskLevel: "High", notes: "Minneapolis requires owner-occupancy. St. Paul limits non-owner rentals. High scrutiny environment." },
  CA: { status: "Restricted", permitRequired: true, permitCost: 450, maxDaysPerYear: 90, ownerOccupancyRequired: true, hotelTaxRate: 14, inspectionRequired: true, riskLevel: "Very High", notes: "LA limits primary residence STRs to 120 days/yr. SF requires host registration and primary residence. Many cities ban STRs entirely." },
  NY: { status: "Prohibited", permitRequired: true, permitCost: 0, maxDaysPerYear: 30, ownerOccupancyRequired: true, hotelTaxRate: 14.75, inspectionRequired: true, riskLevel: "Very High", notes: "NYC Local Law 18 effectively bans most STRs. Entire home rentals require host to be present. Heavy enforcement." },
  AZ: { status: "Permitted", permitRequired: true, permitCost: 250, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 11.57, inspectionRequired: false, riskLevel: "Low", notes: "Arizona state law preempts local STR bans. Transaction privilege tax applies. Scottsdale is a top STR market." },
  WA: { status: "License Required", permitRequired: true, permitCost: 380, maxDaysPerYear: null, ownerOccupancyRequired: false, hotelTaxRate: 10.2, inspectionRequired: true, riskLevel: "Medium", notes: "Seattle requires STR license and operator license. Primary residency not required for secondary units." },
};

function getRegulation(p: Property): STRRegulation {
  const base = STATE_REGS[p.state] ?? {
    status: "License Required" as STRRegStatus,
    permitRequired: true,
    permitCost: 250,
    maxDaysPerYear: null,
    ownerOccupancyRequired: false,
    hotelTaxRate: 8,
    inspectionRequired: false,
    riskLevel: "Medium" as const,
    notes: `Check local regulations for ${p.city}, ${p.state}. Requirements vary by municipality.`,
  };
  return {
    city: p.city,
    state: p.state,
    status: base.status ?? "License Required",
    permitRequired: base.permitRequired ?? true,
    permitCost: base.permitCost ?? 250,
    maxDaysPerYear: base.maxDaysPerYear ?? null,
    ownerOccupancyRequired: base.ownerOccupancyRequired ?? false,
    hotelTaxRate: base.hotelTaxRate ?? 8,
    inspectionRequired: base.inspectionRequired ?? false,
    riskLevel: base.riskLevel ?? "Medium",
    notes: base.notes ?? "",
  };
}

// ── ADR engine ─────────────────────────────────────────────────────────────

function calcBaseADR(p: Property): number {
  // Anchor to price/sqft and local market factors
  const pricePerSqft = p.price / p.sqft;
  let adr = 80 + (pricePerSqft * 0.15) + (p.beds * 25) + (p.baths * 10);
  // Market multiplier by state
  const mults: Record<string, number> = { TN: 1.35, CO: 1.45, FL: 1.30, NV: 1.20, AZ: 1.15, TX: 1.10, NC: 1.05, GA: 1.00, MN: 0.95 };
  adr *= mults[p.state] ?? 1.05;
  // Amenity boosts
  if (p.tags.some(t => t.toLowerCase().includes("pool"))) adr *= 1.18;
  if (p.tags.some(t => t.toLowerCase().includes("smart"))) adr *= 1.05;
  if (p.tags.some(t => t.toLowerCase().includes("mountain") || t.toLowerCase().includes("view"))) adr *= 1.15;
  if (p.tags.some(t => t.toLowerCase().includes("waterfront") || t.toLowerCase().includes("lake"))) adr *= 1.25;
  // Walk score
  if (p.neighborhood.walkScore >= 80) adr *= 1.1;
  return Math.round(adr);
}

// ── Seasons ────────────────────────────────────────────────────────────────

function buildSeasons(p: Property, baseADR: number): SeasonWindow[] {
  const byState: Record<string, SeasonWindow[]> = {
    TN: [
      { name: "Peak", months: ["Jun", "Jul", "Aug", "Oct"], occupancy: 88, adr: Math.round(baseADR * 1.55), color: "#ef4444" },
      { name: "High", months: ["Apr", "May", "Sep", "Dec"], occupancy: 78, adr: Math.round(baseADR * 1.20), color: "#f97316" },
      { name: "Shoulder", months: ["Mar", "Nov"], occupancy: 64, adr: Math.round(baseADR * 0.90), color: "#eab308" },
      { name: "Low", months: ["Jan", "Feb"], occupancy: 48, adr: Math.round(baseADR * 0.70), color: "#6b7280" },
    ],
    CO: [
      { name: "Peak", months: ["Dec", "Jan", "Feb", "Mar"], occupancy: 92, adr: Math.round(baseADR * 1.75), color: "#ef4444" },
      { name: "High", months: ["Jun", "Jul", "Aug"], occupancy: 82, adr: Math.round(baseADR * 1.30), color: "#f97316" },
      { name: "Shoulder", months: ["Apr", "Sep", "Oct"], occupancy: 58, adr: Math.round(baseADR * 0.85), color: "#eab308" },
      { name: "Low", months: ["May", "Nov"], occupancy: 40, adr: Math.round(baseADR * 0.65), color: "#6b7280" },
    ],
    FL: [
      { name: "Peak", months: ["Dec", "Jan", "Feb", "Mar"], occupancy: 90, adr: Math.round(baseADR * 1.60), color: "#ef4444" },
      { name: "High", months: ["Nov", "Apr"], occupancy: 80, adr: Math.round(baseADR * 1.25), color: "#f97316" },
      { name: "Shoulder", months: ["May", "Oct"], occupancy: 65, adr: Math.round(baseADR * 0.90), color: "#eab308" },
      { name: "Low", months: ["Jun", "Jul", "Aug", "Sep"], occupancy: 52, adr: Math.round(baseADR * 0.75), color: "#6b7280" },
    ],
  };

  const seasons = byState[p.state] ?? [
    { name: "Peak" as SeasonName, months: ["Jun", "Jul", "Aug", "Dec"], occupancy: 82, adr: Math.round(baseADR * 1.40), color: "#ef4444" },
    { name: "High" as SeasonName, months: ["Apr", "May", "Sep", "Oct"], occupancy: 72, adr: Math.round(baseADR * 1.15), color: "#f97316" },
    { name: "Shoulder" as SeasonName, months: ["Mar", "Nov"], occupancy: 60, adr: Math.round(baseADR * 0.90), color: "#eab308" },
    { name: "Low" as SeasonName, months: ["Jan", "Feb"], occupancy: 45, adr: Math.round(baseADR * 0.70), color: "#6b7280" },
  ];

  return seasons;
}

function blendedMetrics(seasons: SeasonWindow[]) {
  const totalMonths = seasons.reduce((s, w) => s + w.months.length, 0);
  const weightedOcc = seasons.reduce((s, w) => s + w.occupancy * w.months.length, 0) / totalMonths;
  const weightedADR = seasons.reduce((s, w) => s + w.adr * w.months.length, 0) / totalMonths;
  return { occ: Math.round(weightedOcc), adr: Math.round(weightedADR) };
}

// ── Platforms ──────────────────────────────────────────────────────────────

function buildPlatforms(p: Property, blendedOcc: number, blendedADR: number): PlatformProjection[] {
  const annualNights = Math.round(365 * blendedOcc / 100);

  const platforms: { platform: STRPlatform; occMult: number; adrMult: number; fees: number; pros: string[]; cons: string[] }[] = [
    {
      platform: "Airbnb",
      occMult: 1.0, adrMult: 1.0, fees: 3,
      pros: ["Largest guest pool", "Superhost program boosts visibility", "Strong review system builds trust", "AirCover host protection"],
      cons: ["3% host fee + guest service fee deters some", "Algorithm changes affect ranking", "Strict cancellation policies"],
    },
    {
      platform: "VRBO",
      occMult: 0.82, adrMult: 1.08, fees: 5,
      pros: ["Higher ADR — family/group travelers", "No 'competitor' listings in search", "Annual subscription option saves fees", "Higher loyalty guest demographic"],
      cons: ["Lower overall traffic vs Airbnb", "Slower review accumulation", "Less robust instant booking"],
    },
    {
      platform: "Booking.com",
      occMult: 0.70, adrMult: 0.95, fees: 15,
      pros: ["Global audience — strong international demand", "No guest fees (all to host)", "OTA integration with PMSs", "Instant book default"],
      cons: ["15% commission is highest", "More last-minute bookings → harder to plan", "Less focus on vacation rentals"],
    },
    {
      platform: "Direct",
      occMult: 0.55, adrMult: 1.12, fees: 0,
      pros: ["Zero platform fees", "Build guest loyalty & repeat bookings", "Full control over pricing and policies", "Direct communication with guests"],
      cons: ["Requires marketing investment", "Slower to build initially", "No built-in trust/review system", "More admin overhead"],
    },
  ];

  return platforms.map(pl => {
    const nights = Math.round(annualNights * pl.occMult);
    const adr = Math.round(blendedADR * pl.adrMult);
    const gross = nights * adr;
    const feeAmt = Math.round(gross * pl.fees / 100);
    return {
      platform: pl.platform,
      annualRevenue: gross,
      occupancy: Math.round(blendedOcc * pl.occMult),
      adr,
      fees: pl.fees,
      netRevenue: gross - feeAmt,
      pros: pl.pros,
      cons: pl.cons,
    };
  });
}

// ── Expenses ───────────────────────────────────────────────────────────────

function buildExpenses(p: Property, grossRevenue: number): STRExpense[] {
  const tax = p.price * 0.012;
  const insurance = p.price * 0.006;   // STR insurance is higher than LTR
  const hoa = (p.neighborhood.hoaFee ?? 0) * 12;
  const mgmt = grossRevenue * 0.20;   // 20% STR PM fee
  const cleaning = Math.round(grossRevenue * 0.12);
  const supplies = Math.round(grossRevenue * 0.04);
  const util = p.sqft * 0.9;
  const maintenance = p.price * 0.008;
  const platformFees = Math.round(grossRevenue * 0.03);
  const hotelTax = 0; // collected from guests, passed through
  const furnishing = Math.round(p.price * 0.002); // annualized replacement

  const items: STRExpense[] = [
    { category: "Property Tax", annual: Math.round(tax), notes: "1.2% of assessed value" },
    { category: "STR Insurance", annual: Math.round(insurance), notes: "0.6% — higher than standard homeowners" },
    { category: "Property Management (20%)", annual: Math.round(mgmt), notes: "STR PM fees are 18–25% vs 8–10% for LTR" },
    { category: "Cleaning Fees", annual: cleaning, notes: "12% of revenue — per-stay turnover cleaning" },
    { category: "Toiletries & Supplies", annual: supplies, notes: "4% of revenue — linens, toiletries, consumables" },
    { category: "Utilities", annual: Math.round(util), notes: "$0.90/sqft — guest-paid utilities" },
    { category: "Maintenance & Repairs", annual: Math.round(maintenance), notes: "0.8% of value — higher wear from frequent guests" },
    { category: "Platform Fees (Airbnb 3%)", annual: platformFees, notes: "Host-side platform service fee" },
    { category: "Furnishing Replacement", annual: furnishing, notes: "0.2% of value — annual furniture/decor replacement reserve" },
  ];

  if (hoa > 0) {
    items.push({ category: "HOA Dues", annual: hoa, notes: "Monthly HOA — verify STR is permitted by HOA rules" });
  }

  return items;
}

// ── Comps ──────────────────────────────────────────────────────────────────

const COMP_NAMES = ["The Cozy Nest", "Urban Retreat", "Mountain Escape", "City Loft", "Garden Suite", "The Hideaway", "Riverview Gem", "Downtown Den", "The Sunny Place", "Treehouse Studio"];

function buildComps(p: Property, baseADR: number, blendedOcc: number): STRComparable[] {
  return Array.from({ length: 5 }, (_, i) => {
    const r = pseudo(p, i * 200);
    const r2 = pseudo(p, i * 200 + 99);
    const beds = Math.max(1, p.beds + Math.round((r - 0.5) * 2));
    const dist = +(0.2 + r * 2.8).toFixed(1);
    const occ = Math.max(40, Math.min(95, Math.round(blendedOcc + (r - 0.5) * 25)));
    const adr = Math.max(60, Math.round(baseADR * (0.75 + r * 0.6)));
    const nights = Math.round(365 * occ / 100);
    return {
      nickname: COMP_NAMES[i % COMP_NAMES.length],
      bedrooms: beds,
      distance: `${dist} mi`,
      adr,
      occupancy: occ,
      annualRevenue: nights * adr,
      rating: +(4.2 + r2 * 0.7).toFixed(1),
      reviews: Math.round(12 + r2 * 180),
      superhost: r2 > 0.6,
    };
  });
}

// ── Setup Costs ────────────────────────────────────────────────────────────

function buildSetupCosts(p: Property) {
  const base = p.price;
  return [
    { item: "Furniture & Décor", cost: Math.round(base * 0.025) },
    { item: "Kitchen Essentials", cost: Math.round(base * 0.004) },
    { item: "Bedding & Linens (3 sets/bed)", cost: p.beds * 450 },
    { item: "Smart Lock & Security Camera", cost: 650 },
    { item: "High-Speed WiFi Setup", cost: 250 },
    { item: "Professional Photography", cost: 350 },
    { item: "STR Permit & License", cost: getRegulation(p).permitCost },
    { item: "STR Insurance (first year)", cost: Math.round(base * 0.006) },
    { item: "Cleaning Supplies & Welcome Kit", cost: 320 },
    { item: "Contingency Reserve (5%)", cost: 0 }, // calculated below
  ].map((item, i, arr) => {
    if (item.item === "Contingency Reserve (5%)") {
      const subtotal = arr.slice(0, -1).reduce((s, a) => s + a.cost, 0);
      return { ...item, cost: Math.round(subtotal * 0.05) };
    }
    return item;
  });
}

// ── vs LTR ────────────────────────────────────────────────────────────────

function calcVsLTR(p: Property, strGross: number, strExp: number): STRVsLTR {
  const ltrGross = (p.rentEstimate ?? Math.round(p.price * 0.006)) * 12;
  const ltrExp = Math.round(ltrGross * 0.40 + p.price * 0.012);
  const strNOI = strGross - strExp;
  const ltrNOI = ltrGross - ltrExp;

  // break-even: what occupancy makes STR = LTR?
  // STR Revenue at X occupancy = ltrNOI + strExp
  // X * 365 * blendedADR * 0.97 = ltrNOI + strExp → solve for X
  const blendedADR = Math.round(strGross / (365 * 0.68));
  const breakEven = Math.round(((ltrNOI + strExp) / (365 * blendedADR * 0.97)) * 100);

  const rec =
    strNOI > ltrNOI * 1.3
      ? "STR strongly favored — 30%+ premium over LTR after expenses."
      : strNOI > ltrNOI * 1.1
      ? "STR favored — meaningful premium if you can manage guest turnover."
      : strNOI > ltrNOI
      ? "STR slight edge — consider management overhead before deciding."
      : "LTR may be preferable — lower stress, stable income, lower regulatory risk.";

  return {
    strGrossRevenue: strGross,
    strExpenses: strExp,
    strNOI,
    strCapRate: +((strNOI / p.price) * 100).toFixed(2),
    ltrGrossRevenue: ltrGross,
    ltrExpenses: ltrExp,
    ltrNOI,
    ltrCapRate: +((ltrNOI / p.price) * 100).toFixed(2),
    strPremium: strNOI - ltrNOI,
    strPremiumPct: Math.round(((strNOI - ltrNOI) / Math.abs(ltrNOI)) * 100),
    recommendation: rec,
    breakEvenOccupancy: Math.max(25, Math.min(95, breakEven)),
  };
}

// ── AI Insights ────────────────────────────────────────────────────────────

function buildInsights(p: Property, report: Omit<STRReport, "aiInsights" | "riskFlags">): string[] {
  const insights: string[] = [];
  if (report.blendedOccupancy >= 70) insights.push(`Strong ${report.blendedOccupancy}% projected occupancy — above the 65% STR break-even threshold for this market.`);
  if (report.baseADR >= 200) insights.push(`Premium ADR of $${report.baseADR}/night positions this property in the top tier of the local STR market.`);
  if (p.tags.some(t => t.toLowerCase().includes("pool"))) insights.push("Pool increases ADR by 15–25% and drives peak-season demand — a key differentiator for families.");
  if (p.neighborhood.walkScore >= 75) insights.push(`High walk score (${p.neighborhood.walkScore}) appeals to urban travelers who book for proximity to dining and entertainment.`);
  if (report.vsLTR.strPremiumPct >= 30) insights.push(`STR generates ${report.vsLTR.strPremiumPct}% more NOI than long-term rental — strong case for the STR strategy.`);
  insights.push(`Listing on both Airbnb and VRBO typically increases bookings by 25–40% vs single-platform strategy.`);
  if (p.beds >= 3) insights.push(`${p.beds}-bedroom properties perform well on VRBO — family groups are willing to pay a premium for space.`);
  return insights.slice(0, 5);
}

function buildRiskFlags(p: Property, reg: STRRegulation): string[] {
  const flags: string[] = [];
  if (reg.riskLevel === "Very High") flags.push(`High regulatory risk in ${p.state} — verify current STR laws before purchase.`);
  if (reg.riskLevel === "High") flags.push(`${p.city} has restrictive STR rules — owner-occupancy or day limits may apply.`);
  if (reg.ownerOccupancyRequired) flags.push("Owner-occupancy required — this cannot be a pure investment property STR.");
  if (reg.maxDaysPerYear && reg.maxDaysPerYear < 180) flags.push(`Capped at ${reg.maxDaysPerYear} rental days/year — severely limits revenue potential.`);
  if ((p.neighborhood.hoaFee ?? 0) > 0) flags.push("HOA community — verify STR is not prohibited by CC&Rs before listing.");
  if (p.neighborhood.floodRisk !== "Low") flags.push(`Flood risk: ${p.neighborhood.floodRisk} — increased insurance costs; guests may be concerned during storm season.`);
  return flags;
}

// ── Main export ────────────────────────────────────────────────────────────

export function generateSTRReport(p: Property): STRReport {
  const baseADR = calcBaseADR(p);
  const seasons = buildSeasons(p, baseADR);
  const { occ: blendedOcc, adr: blendedADR } = blendedMetrics(seasons);

  const annualNights = Math.round(365 * blendedOcc / 100);
  const grossRevenue = annualNights * blendedADR;
  const platformFeeAmt = Math.round(grossRevenue * 0.03); // Airbnb base
  const netRevenue = grossRevenue - platformFeeAmt;

  const expenses = buildExpenses(p, grossRevenue);
  const totalExpenses = expenses.reduce((s, e) => s + e.annual, 0);
  const noi = netRevenue - totalExpenses;
  const capRate = +((noi / p.price) * 100).toFixed(2);
  const downPayment = p.price * 0.25;
  const loanAmount = p.price * 0.75;
  const monthlyRate = 7.25 / 100 / 12;
  const n = 360;
  const monthlyMortgage = Math.round(loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1));
  const annualDebtService = monthlyMortgage * 12;
  const cashFlow = noi - annualDebtService;
  const cashOnCash = +((cashFlow / downPayment) * 100).toFixed(2);

  const platforms = buildPlatforms(p, blendedOcc, blendedADR);
  const comparables = buildComps(p, baseADR, blendedOcc);
  const regulation = getRegulation(p);
  const vsLTR = calcVsLTR(p, grossRevenue, totalExpenses);
  const setupCosts = buildSetupCosts(p);

  const partial = {
    property: p, baseADR, blendedOccupancy: blendedOcc,
    annualGrossRevenue: grossRevenue, annualNetRevenue: netRevenue,
    seasons, platforms, expenses, totalExpenses, noi, capRate, cashOnCash,
    comparables, regulation, vsLTR, setupCosts,
  };

  return {
    ...partial,
    aiInsights: buildInsights(p, partial as STRReport),
    riskFlags: buildRiskFlags(p, regulation),
  };
}
