import { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type ForeclosureStage =
  | "Pre-Foreclosure (NOD)"
  | "Lis Pendens"
  | "Sheriff Sale / Auction"
  | "REO (Bank-Owned)"
  | "Short Sale"
  | "HUD Home";

export type DistressType =
  | "Foreclosure"
  | "Short Sale"
  | "REO"
  | "Tax Lien"
  | "Probate"
  | "Divorce Sale"
  | "Fire Damage"
  | "Vacant/Abandoned";

export type LienType = "Mortgage" | "Tax" | "HOA" | "Mechanic" | "Judgment";
export type BidStrategy = "Opening" | "Aggressive" | "Max Walk-Away";
export type RepairTier = "Cosmetic" | "Moderate" | "Heavy" | "Gut Rehab";

export interface Lien {
  type: LienType;
  holder: string;
  amount: number;
  priority: number;   // 1 = first position
  status: "Active" | "Disputed" | "Paid at Close";
  notes: string;
}

export interface TitleIssue {
  issue: string;
  severity: "Minor" | "Moderate" | "Major" | "Deal Killer";
  estimatedCost: number;
  resolutionTime: string;
  notes: string;
}

export interface DistressRepair {
  category: string;
  description: string;
  tier: RepairTier;
  lowCost: number;
  highCost: number;
  diy: boolean;
  urgency: "Immediate" | "Pre-Occupancy" | "Year 1" | "Optional";
}

export interface AuctionBid {
  strategy: BidStrategy;
  amount: number;
  reasoning: string;
  winProbability: string;
  expectedROI: number;
}

export interface ARVAnalysis {
  afterRepairValue: number;
  arvMethod: string;
  repairEstimateLow: number;
  repairEstimateHigh: number;
  allInCostLow: number;
  allInCostHigh: number;
  grossProfitLow: number;
  grossProfitHigh: number;
  rule70pct: number;          // 70% of ARV minus repairs
  maxOfferCash: number;
  maxOfferFinanced: number;
  flipROILow: number;
  flipROIHigh: number;
  holdCapRate: number;
  recommendation: "Strong Buy" | "Buy" | "Proceed with Caution" | "Pass";
}

export interface ForeclosureTimeline {
  stage: string;
  daysFromStart: number;
  description: string;
  keyAction: string;
  buyerOpportunity: boolean;
}

export interface FinancingOption {
  name: string;
  type: "Cash" | "Hard Money" | "Bridge" | "Conventional" | "FHA 203k" | "Portfolio";
  ltv: number;
  rate: number;
  term: string;
  closingDays: number;
  pros: string[];
  cons: string[];
  available: boolean;    // for this property type
  monthlyPayment: number;
}

export interface ForeclosureReport {
  property: Property;
  distressType: DistressType;
  foreclosureStage: ForeclosureStage;
  listPrice: number;
  estimatedMarketValue: number;
  discountToPricePercent: number;
  liens: Lien[];
  totalLienLoad: number;
  titleIssues: TitleIssue[];
  repairs: DistressRepair[];
  repairLow: number;
  repairHigh: number;
  arv: ARVAnalysis;
  auctionBids: AuctionBid[];
  timeline: ForeclosureTimeline[];
  financing: FinancingOption[];
  dueDiligenceChecklist: { task: string; critical: boolean; timeframe: string }[];
  aiInsights: string[];
  redFlags: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function pseudo(p: Property, offset = 0): number {
  const s = p.price + p.sqft + p.beds * 1000 + offset;
  return ((s * 9301 + 49297) % 233280) / 233280;
}

// ── Distress Type & Stage ─────────────────────────────────────────────────

function pickDistressType(p: Property): DistressType {
  const r = pseudo(p, 1);
  const types: DistressType[] = ["Foreclosure", "REO", "Short Sale", "Foreclosure", "REO", "Tax Lien", "Probate", "Divorce Sale"];
  return types[Math.floor(r * types.length)];
}

function pickStage(distressType: DistressType): ForeclosureStage {
  if (distressType === "REO") return "REO (Bank-Owned)";
  if (distressType === "Short Sale") return "Short Sale";
  const stages: ForeclosureStage[] = [
    "Pre-Foreclosure (NOD)", "Lis Pendens", "Sheriff Sale / Auction", "REO (Bank-Owned)",
  ];
  return stages[Math.floor(Math.abs(Math.sin(Date.now() * 0.00001)) * stages.length)];
}

// ── Discount ───────────────────────────────────────────────────────────────

function calcDiscount(distressType: DistressType, stage: ForeclosureStage): number {
  const discounts: Partial<Record<DistressType | ForeclosureStage, number>> = {
    "REO (Bank-Owned)": 18,
    "Sheriff Sale / Auction": 28,
    "Pre-Foreclosure (NOD)": 12,
    "Lis Pendens": 15,
    "Short Sale": 14,
    "Tax Lien": 35,
    "Probate": 16,
    "Divorce Sale": 10,
  };
  return discounts[stage] ?? discounts[distressType] ?? 15;
}

// ── Liens ─────────────────────────────────────────────────────────────────

function buildLiens(p: Property, distressType: DistressType): Lien[] {
  const r = pseudo(p, 50);
  const firstMortgage = Math.round(p.price * (0.55 + r * 0.25));
  const liens: Lien[] = [
    {
      type: "Mortgage",
      holder: ["Wells Fargo Bank", "Chase Home Finance", "Bank of America", "Nationstar Mortgage", "Specialized Loan Servicing"][Math.floor(r * 5)],
      amount: firstMortgage,
      priority: 1,
      status: "Active",
      notes: "First position lien — must be paid at closing or assumed",
    },
  ];

  if (distressType === "Tax Lien" || pseudo(p, 60) > 0.5) {
    liens.push({
      type: "Tax",
      holder: `${p.city} County Tax Collector`,
      amount: Math.round(p.price * 0.015 * (1 + pseudo(p, 65) * 3)),
      priority: 2,
      status: "Active",
      notes: "Property tax lien — super-priority in most states, survives foreclosure",
    });
  }

  if ((p.neighborhood.hoaFee ?? 0) > 0 && pseudo(p, 70) > 0.4) {
    liens.push({
      type: "HOA",
      holder: `${p.neighborhood.name ?? "Community"} HOA`,
      amount: Math.round((p.neighborhood.hoaFee ?? 0) * (6 + pseudo(p, 75) * 18)),
      priority: 3,
      status: "Active",
      notes: "HOA delinquency — may have super-priority status for last 6 months of dues",
    });
  }

  if (pseudo(p, 80) > 0.65) {
    liens.push({
      type: "Mechanic",
      holder: "ABC Contractors LLC",
      amount: Math.round(8000 + pseudo(p, 85) * 35000),
      priority: 4,
      status: "Disputed",
      notes: "Mechanic's lien from prior contractor — must be resolved before clean title",
    });
  }

  return liens;
}

// ── Title Issues ──────────────────────────────────────────────────────────

function buildTitleIssues(p: Property, distressType: DistressType): TitleIssue[] {
  const issues: TitleIssue[] = [];
  const r = pseudo(p, 100);

  if (distressType === "Foreclosure" || distressType === "REO") {
    issues.push({
      issue: "Foreclosure sale redemption period",
      severity: "Moderate",
      estimatedCost: 0,
      resolutionTime: "60–180 days (state-dependent)",
      notes: "Prior owner may have right to redeem property by paying off debt. Check state law.",
    });
  }

  if (r > 0.3) {
    issues.push({
      issue: "Missing or defective deed in chain of title",
      severity: r > 0.7 ? "Major" : "Minor",
      estimatedCost: Math.round(500 + r * 2500),
      resolutionTime: "2–6 weeks",
      notes: "Requires quiet title action or title insurance endorsement to cure.",
    });
  }

  if (pseudo(p, 110) > 0.5) {
    issues.push({
      issue: "Unpaid municipal code violations / open permits",
      severity: "Moderate",
      estimatedCost: Math.round(1500 + pseudo(p, 115) * 8000),
      resolutionTime: "4–12 weeks",
      notes: "All open permits and violations must be closed before lender will fund.",
    });
  }

  if (distressType === "Probate") {
    issues.push({
      issue: "Probate court approval required",
      severity: "Major",
      estimatedCost: 2500,
      resolutionTime: "60–120 days",
      notes: "Sale must be confirmed by probate court. Overbid process may apply.",
    });
  }

  issues.push({
    issue: "Unknown easements or encroachments",
    severity: "Minor",
    estimatedCost: 400,
    resolutionTime: "2–4 weeks",
    notes: "Survey required to identify any encroachments onto neighboring parcels.",
  });

  return issues;
}

// ── Repairs ───────────────────────────────────────────────────────────────

function buildRepairs(p: Property, distressType: DistressType): DistressRepair[] {
  const r = pseudo(p, 150);
  const tier: RepairTier =
    distressType === "Fire Damage" ? "Gut Rehab" :
    distressType === "Vacant/Abandoned" || r > 0.7 ? "Heavy" :
    r > 0.4 ? "Moderate" : "Cosmetic";

  const all: DistressRepair[] = [
    { category: "Roof", description: "Full roof replacement or repair", tier: "Moderate", lowCost: 8500, highCost: 18000, diy: false, urgency: "Immediate" },
    { category: "HVAC", description: "Replace/repair heating & cooling system", tier: "Moderate", lowCost: 4500, highCost: 9500, diy: false, urgency: "Pre-Occupancy" },
    { category: "Electrical", description: "Panel upgrade, rewiring hazards, GFCI", tier: "Heavy", lowCost: 3500, highCost: 12000, diy: false, urgency: "Immediate" },
    { category: "Plumbing", description: "Repair/replace leaking pipes, fixtures, water heater", tier: "Moderate", lowCost: 2500, highCost: 8500, diy: false, urgency: "Pre-Occupancy" },
    { category: "Foundation", description: "Crack repair, drainage, waterproofing", tier: "Heavy", lowCost: 5000, highCost: 25000, diy: false, urgency: "Immediate" },
    { category: "Windows & Doors", description: "Replace broken, sealed-unit-failed, or boarded windows", tier: "Moderate", lowCost: 3000, highCost: 9000, diy: false, urgency: "Pre-Occupancy" },
    { category: "Flooring", description: "Replace carpet, refinish hardwood, tile repair", tier: "Cosmetic", lowCost: 4000, highCost: 12000, diy: true, urgency: "Pre-Occupancy" },
    { category: "Kitchen", description: "Cabinet refresh, countertops, appliances", tier: "Moderate", lowCost: 8000, highCost: 22000, diy: true, urgency: "Year 1" },
    { category: "Bathrooms", description: "Fixtures, tile, vanity, toilet replacement", tier: "Cosmetic", lowCost: 3500, highCost: 9000, diy: true, urgency: "Year 1" },
    { category: "Paint (Interior)", description: "Full interior repaint", tier: "Cosmetic", lowCost: 2500, highCost: 5500, diy: true, urgency: "Pre-Occupancy" },
    { category: "Paint (Exterior)", description: "Power wash and repaint exterior", tier: "Cosmetic", lowCost: 2000, highCost: 6000, diy: false, urgency: "Year 1" },
    { category: "Landscaping", description: "Overgrowth clearing, sod, basic landscaping", tier: "Cosmetic", lowCost: 1500, highCost: 5000, diy: true, urgency: "Optional" },
    { category: "Mold Remediation", description: "Test and remediate moisture/mold damage", tier: "Heavy", lowCost: 3000, highCost: 15000, diy: false, urgency: "Immediate" },
    { category: "Pest / Termite", description: "Termite treatment, wood damage repair", tier: "Moderate", lowCost: 1200, highCost: 8000, diy: false, urgency: "Pre-Occupancy" },
    { category: "Septic / Sewer", description: "Inspect, pump, or replace septic system", tier: "Heavy", lowCost: 3500, highCost: 18000, diy: false, urgency: "Immediate" },
  ];

  const TIER_ORDER: RepairTier[] = ["Cosmetic", "Moderate", "Heavy", "Gut Rehab"];
  const tierIdx = TIER_ORDER.indexOf(tier);
  // Include items at or below current damage tier, plus some randoms
  return all.filter((item, i) => {
    const itemIdx = TIER_ORDER.indexOf(item.tier);
    return itemIdx <= tierIdx || pseudo(p, 150 + i) > 0.55;
  }).slice(0, 10);
}

// ── ARV Analysis ──────────────────────────────────────────────────────────

function buildARV(p: Property, listPrice: number, repairs: DistressRepair[]): ARVAnalysis {
  const arv = Math.round(p.price * 1.0); // The property's listed "price" is already market value; distressed price is discounted
  const repairLow = repairs.reduce((s, r) => s + r.lowCost, 0);
  const repairHigh = repairs.reduce((s, r) => s + r.highCost, 0);
  const allInLow = listPrice + repairLow;
  const allInHigh = listPrice + repairHigh;
  const rule70 = Math.round(arv * 0.70 - repairLow);
  const maxCash = rule70;
  const maxFinanced = Math.round(arv * 0.75 - repairLow);
  const grossLow = arv - allInHigh;
  const grossHigh = arv - allInLow;
  const flipROILow = Math.round((grossLow / allInHigh) * 100);
  const flipROIHigh = Math.round((grossHigh / allInLow) * 100);

  const monthlyRent = Math.round(arv * 0.007);
  const annualRent = monthlyRent * 12;
  const annualExpenses = annualRent * 0.45;
  const noi = annualRent - annualExpenses;
  const holdCapRate = +((noi / allInLow) * 100).toFixed(2);

  const rec: ARVAnalysis["recommendation"] =
    listPrice <= maxCash && flipROIHigh >= 25 ? "Strong Buy" :
    listPrice <= maxCash * 1.05 ? "Buy" :
    listPrice <= maxCash * 1.15 ? "Proceed with Caution" : "Pass";

  return {
    afterRepairValue: arv,
    arvMethod: "Comparable sales within 0.5mi, adjusted for condition and upgrades",
    repairEstimateLow: repairLow,
    repairEstimateHigh: repairHigh,
    allInCostLow: allInLow,
    allInCostHigh: allInHigh,
    grossProfitLow: grossLow,
    grossProfitHigh: grossHigh,
    rule70pct: rule70,
    maxOfferCash: maxCash,
    maxOfferFinanced: maxFinanced,
    flipROILow,
    flipROIHigh,
    holdCapRate,
    recommendation: rec,
  };
}

// ── Auction Bids ──────────────────────────────────────────────────────────

function buildAuctionBids(listPrice: number, arv: ARVAnalysis): AuctionBid[] {
  return [
    {
      strategy: "Opening",
      amount: Math.round(listPrice * 0.85 / 1000) * 1000,
      reasoning: "Anchor low — signals intent without revealing max. Creates negotiating room.",
      winProbability: "15–25%",
      expectedROI: arv.flipROIHigh,
    },
    {
      strategy: "Aggressive",
      amount: Math.round(arv.maxOfferCash * 0.97 / 1000) * 1000,
      reasoning: "Close to 70% rule max — competitive but disciplined. Wins most motivated sellers.",
      winProbability: "55–70%",
      expectedROI: Math.round(arv.flipROIHigh * 0.7),
    },
    {
      strategy: "Max Walk-Away",
      amount: arv.maxOfferCash,
      reasoning: "Absolute maximum per 70% rule. Above this price, the deal no longer pencils for a flip.",
      winProbability: "80–90%",
      expectedROI: Math.max(5, Math.round(arv.flipROILow * 0.8)),
    },
  ];
}

// ── Timeline ──────────────────────────────────────────────────────────────

const FORECLOSURE_TIMELINE: ForeclosureTimeline[] = [
  { stage: "Missed Payment(s)", daysFromStart: 0, description: "Borrower misses 1–3 mortgage payments. Lender begins collection calls.", keyAction: "Monitor for NOD filing — this is your earliest warning signal.", buyerOpportunity: false },
  { stage: "Notice of Default (NOD)", daysFromStart: 90, description: "Lender files public notice of default with county recorder. Pre-foreclosure begins.", keyAction: "Contact owner directly with a compassionate offer. Highest discount available here.", buyerOpportunity: true },
  { stage: "Lis Pendens / Foreclosure Filed", daysFromStart: 120, description: "Lawsuit filed (judicial states) or trustee sale notice recorded (non-judicial).", keyAction: "Negotiate short sale or pre-foreclosure purchase through owner or their attorney.", buyerOpportunity: true },
  { stage: "Redemption / Cure Period", daysFromStart: 180, description: "Owner has legal right to cure default by paying arrears. Varies by state (21–180+ days).", keyAction: "Submit offer contingent on clean title. Title search is critical at this stage.", buyerOpportunity: true },
  { stage: "Sheriff Sale / Trustee Auction", daysFromStart: 270, description: "Property sold at public auction to highest bidder. Buyer often purchases sight-unseen.", keyAction: "Register as bidder. Research liens, title, and interior condition before bidding.", buyerOpportunity: true },
  { stage: "Post-Sale Redemption Period", daysFromStart: 280, description: "Some states allow owner to redeem after sale (up to 1 year). Title is clouded.", keyAction: "Verify your state's post-sale redemption law before taking possession.", buyerOpportunity: false },
  { stage: "REO (Lender Takes Title)", daysFromStart: 310, description: "If no bidder meets minimum, lender takes title and lists as REO through listing agent.", keyAction: "Submit through listing agent. Banks respond to clean, all-cash or pre-approved offers.", buyerOpportunity: true },
  { stage: "REO Listed on MLS", daysFromStart: 340, description: "Bank lists property, usually at discount. May require AS-IS addendum.", keyAction: "Include inspection contingency. Get AS-IS clause carve-out for major systems if possible.", buyerOpportunity: true },
];

// ── Financing ─────────────────────────────────────────────────────────────

function buildFinancing(p: Property, listPrice: number, distressType: DistressType): FinancingOption[] {
  const loan75 = listPrice * 0.75;
  const mr75 = 7.5 / 100 / 12;
  const n = 360;
  const payment75 = Math.round(loan75 * (mr75 * Math.pow(1 + mr75, n)) / (Math.pow(1 + mr75, n) - 1));

  const loanHM = listPrice * 0.70;
  const mrHM = 12.0 / 100 / 12;
  const n12 = 12;
  const paymentHM = Math.round(loanHM * (mrHM * Math.pow(1 + mrHM, n12)) / (Math.pow(1 + mrHM, n12) - 1));

  const loan203k = listPrice * 0.965;
  const mr203k = 7.75 / 100 / 12;
  const payment203k = Math.round(loan203k * (mr203k * Math.pow(1 + mr203k, n)) / (Math.pow(1 + mr203k, n) - 1));

  const isAuction = distressType === "Foreclosure";

  return [
    {
      name: "All-Cash",
      type: "Cash",
      ltv: 0,
      rate: 0,
      term: "None",
      closingDays: 7,
      pros: ["Fastest close (7–14 days)", "Wins at auction", "No appraisal contingency", "Maximum negotiating leverage"],
      cons: ["100% capital tied up", "No leverage on appreciation", "Opportunity cost of capital"],
      available: true,
      monthlyPayment: 0,
    },
    {
      name: "Hard Money Loan",
      type: "Hard Money",
      ltv: 70,
      rate: 12.0,
      term: "6–18 months",
      closingDays: 14,
      pros: ["Fast close (10–14 days)", "Asset-based underwriting", "Good for fix-and-flip", "No income verification"],
      cons: ["12–14% interest rate", "2–4 points upfront", "Short term — must exit or refi", "Higher carrying cost"],
      available: true,
      monthlyPayment: paymentHM,
    },
    {
      name: "Bridge Loan",
      type: "Bridge",
      ltv: 75,
      rate: 9.5,
      term: "12–24 months",
      closingDays: 21,
      pros: ["Faster than conventional", "Higher LTV than hard money", "Good for transitional properties", "Can refi into perm after stabilize"],
      cons: ["Still higher rate than conventional", "Requires exit strategy", "Fees can be significant", "Limited lenders in this space"],
      available: distressType !== "Foreclosure",
      monthlyPayment: payment75,
    },
    {
      name: "Conventional (25% Down)",
      type: "Conventional",
      ltv: 75,
      rate: 7.5,
      term: "30 years",
      closingDays: 35,
      pros: ["Lowest long-term rate", "Preserves capital", "Best for move-in ready REO", "Builds equity with P&I"],
      cons: ["45-day close (can't compete with cash)", "Requires habitable condition", "Appraisal contingency risk", "Income documentation required"],
      available: distressType === "REO" || distressType === "Short Sale",
      monthlyPayment: payment75,
    },
    {
      name: "FHA 203(k) Rehab Loan",
      type: "FHA 203k",
      ltv: 96.5,
      rate: 7.75,
      term: "30 years",
      closingDays: 60,
      pros: ["Only 3.5% down", "Covers purchase + renovation", "Primary residence purchase option", "FHA rates competitive"],
      cons: ["60+ day close", "Requires FHA-approved contractor", "MIP for life of loan", "Borrower must occupy"],
      available: distressType === "REO" || distressType === "Short Sale",
      monthlyPayment: payment203k,
    },
  ];
}

// ── DD Checklist ──────────────────────────────────────────────────────────

function buildDDChecklist(distressType: DistressType): { task: string; critical: boolean; timeframe: string }[] {
  const base = [
    { task: "Order preliminary title report (title company)", critical: true, timeframe: "Day 1" },
    { task: "Research all recorded liens at county recorder's office", critical: true, timeframe: "Day 1–3" },
    { task: "Verify property taxes are current (county assessor)", critical: true, timeframe: "Day 1" },
    { task: "Check for open code violations (city/county building dept)", critical: true, timeframe: "Day 1–3" },
    { task: "Walk exterior and photograph condition (if occupied, do drive-by)", critical: true, timeframe: "Day 1–5" },
    { task: "Schedule interior inspection (general contractor + specialist)", critical: true, timeframe: "Day 3–10" },
    { task: "Verify HOA status and delinquency (if applicable)", critical: false, timeframe: "Day 2–5" },
    { task: "Research zoning and permitted use (county planning dept)", critical: false, timeframe: "Day 3–7" },
    { task: "Confirm utility availability and service status", critical: false, timeframe: "Day 3–7" },
    { task: "Pull permit history from building department", critical: true, timeframe: "Day 3–7" },
    { task: "Environmental search (Phase 1 if commercial/mixed use history)", critical: false, timeframe: "Day 5–14" },
    { task: "Verify legal description matches county records", critical: true, timeframe: "Day 3–7" },
    { task: "Survey property if boundary disputes possible", critical: false, timeframe: "Day 7–14" },
  ];

  if (distressType === "Foreclosure" || distressType === "REO") {
    base.push({ task: "Confirm post-sale redemption period in your state", critical: true, timeframe: "Before Bid" });
    base.push({ task: "Research prior owner occupancy and any personal property left", critical: false, timeframe: "Day 1–3" });
  }

  if (distressType === "Short Sale") {
    base.push({ task: "Verify lender has approved short sale (or get pre-approval timeline)", critical: true, timeframe: "Day 1" });
    base.push({ task: "Confirm no additional liens that lender won't release", critical: true, timeframe: "Day 3–7" });
  }

  if (distressType === "Probate") {
    base.push({ task: "Confirm probate court will approve sale timeline", critical: true, timeframe: "Day 1" });
    base.push({ task: "Identify all heirs and confirm no objections", critical: true, timeframe: "Day 3–10" });
  }

  return base;
}

// ── AI Insights ────────────────────────────────────────────────────────────

function buildInsights(p: Property, report: Partial<ForeclosureReport>): string[] {
  const arv = report.arv!;
  const insights: string[] = [];

  if (report.discountToPricePercent! >= 20) {
    insights.push(`${report.discountToPricePercent}% below market value — significant distress discount creates meaningful equity on Day 1.`);
  }
  if (arv.recommendation === "Strong Buy" || arv.recommendation === "Buy") {
    insights.push(`At list price, all-in cost is ${Math.round((arv.allInCostLow / arv.afterRepairValue) * 100)}% of ARV — ${arv.recommendation === "Strong Buy" ? "well inside" : "inside"} the 70% rule threshold.`);
  }
  if (arv.holdCapRate >= 6) {
    insights.push(`Buy-and-hold cap rate of ${arv.holdCapRate}% post-renovation makes this viable as a rental — not just a flip.`);
  }
  if ((report.liens ?? []).length === 1) {
    insights.push("Clean lien stack (first mortgage only) — no junior liens to negotiate or pay off, reducing closing complexity.");
  }
  insights.push("Distressed properties require 15–20% contingency buffer on top of repair estimates — build it into your max offer.");

  return insights.slice(0, 4);
}

function buildRedFlags(p: Property, report: Partial<ForeclosureReport>): string[] {
  const flags: string[] = [];
  const arv = report.arv!;

  if (report.listPrice! > arv.maxOfferCash) flags.push(`List price $${report.listPrice!.toLocaleString()} exceeds 70%-rule max offer of $${arv.maxOfferCash.toLocaleString()} — deal doesn't pencil at current ask.`);
  if ((report.totalLienLoad ?? 0) > report.listPrice! * 0.85) flags.push("Heavy lien load — junior liens may not release, complicating close or requiring full payoff.");
  if (report.titleIssues?.some(t => t.severity === "Deal Killer")) flags.push("Title has a potential deal-killer issue — engage title attorney before proceeding.");
  if (report.distressType === "Foreclosure") flags.push("Foreclosure purchase often AS-IS with no seller disclosures — budget aggressively for unknowns.");
  if (p.yearBuilt < 1978) flags.push(`Built ${p.yearBuilt} — lead paint and asbestos testing required before renovation begins.`);

  return flags;
}

// ── Main export ────────────────────────────────────────────────────────────

export function generateForeclosureReport(p: Property): ForeclosureReport {
  const distressType = pickDistressType(p);
  const foreclosureStage = pickStage(distressType);
  const discountPct = calcDiscount(distressType, foreclosureStage);
  const listPrice = Math.round(p.price * (1 - discountPct / 100) / 1000) * 1000;
  const estimatedMarketValue = p.price;

  const liens = buildLiens(p, distressType);
  const totalLienLoad = liens.reduce((s, l) => s + l.amount, 0);
  const titleIssues = buildTitleIssues(p, distressType);
  const repairs = buildRepairs(p, distressType);
  const repairLow = repairs.reduce((s, r) => s + r.lowCost, 0);
  const repairHigh = repairs.reduce((s, r) => s + r.highCost, 0);
  const arv = buildARV(p, listPrice, repairs);
  const auctionBids = buildAuctionBids(listPrice, arv);
  const financing = buildFinancing(p, listPrice, distressType);
  const dueDiligenceChecklist = buildDDChecklist(distressType);

  const partial: Partial<ForeclosureReport> = {
    property: p, distressType, foreclosureStage, listPrice, estimatedMarketValue,
    discountToPricePercent: discountPct, liens, totalLienLoad, titleIssues,
    repairs, repairLow, repairHigh, arv, auctionBids,
    timeline: FORECLOSURE_TIMELINE, financing, dueDiligenceChecklist,
  };

  return {
    ...partial as ForeclosureReport,
    aiInsights: buildInsights(p, partial),
    redFlags: buildRedFlags(p, partial),
  };
}
