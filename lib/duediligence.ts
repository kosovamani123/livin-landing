import type { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type InspectionSeverity = "Critical" | "Major" | "Minor" | "Cosmetic";

export interface InspectionFinding {
  id: string;
  category: string;
  item: string;
  severity: InspectionSeverity;
  estimatedCost: number;
  negotiationLeverage: "High" | "Medium" | "Low";
  description: string;
  recommendation: "Negotiate Credit" | "Require Repair" | "Monitor" | "Cosmetic Only";
}

export interface InspectionSummary {
  findings: InspectionFinding[];
  totalCost: number;
  criticalCount: number;
  majorCount: number;
  minorCount: number;
  cosmeticCount: number;
  overallRisk: "High" | "Moderate" | "Low";
  negotiationLeverageScore: number; // 0–100
  topActions: string[];
}

export interface ClueClaim {
  year: number;
  type: string;
  amount: number;
  status: "Paid" | "Open" | "Denied";
}

export interface ClueReport {
  claims: ClueClaim[];
  totalClaims: number;
  totalPaid: number;
  riskScore: number; // 0–100, lower = riskier for insurer
  insurabilityRating: "Excellent" | "Good" | "Fair" | "Difficult";
  estimatedAnnualPremium: number;
  redFlags: string[];
  notes: string;
}

export interface TitleIssue {
  type: string;
  severity: "Blocking" | "Concern" | "Minor";
  description: string;
  resolution: string;
}

export interface TitleReport {
  ownershipHistory: { year: number; owner: string; price: number }[];
  yearsCurrentOwner: number;
  liens: { type: string; amount: number; status: string }[];
  issues: TitleIssue[];
  titleGrade: "Clean" | "Minor Issues" | "Issues Found" | "Problematic";
  titleInsuranceCost: number; // one-time owner's policy
  recommendation: string;
}

export type HazardLevel = "None" | "Low" | "Moderate" | "High" | "Very High";

export interface EnvironmentalHazard {
  name: string;
  level: HazardLevel;
  detail: string;
  action: string;
  icon: string;
}

export interface EnvironmentalReport {
  hazards: EnvironmentalHazard[];
  overallRiskScore: number; // 0–100 (lower = safer)
  insuranceImpact: string;
  topConcerns: string[];
}

export interface DueDiligenceReport {
  property: Property;
  inspection: InspectionSummary;
  clue: ClueReport;
  title: TitleReport;
  environmental: EnvironmentalReport;
  dueDiligencePeriodDays: number;
  checklist: { task: string; daysFromAcceptance: number; critical: boolean }[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function seed(n: number) {
  // deterministic pseudo-random from number
  let x = Math.sin(n + 1) * 10000;
  return x - Math.floor(x);
}

function deterministicChoice<T>(arr: T[], n: number): T {
  return arr[Math.floor(seed(n) * arr.length)];
}

// ── Inspection Engine ──────────────────────────────────────────────────────

export function generateInspection(p: Property): InspectionSummary {
  const age = 2025 - p.yearBuilt;
  const findings: InspectionFinding[] = [];
  let idCounter = 0;

  function finding(
    category: string,
    item: string,
    severity: InspectionSeverity,
    cost: number,
    leverage: "High" | "Medium" | "Low",
    description: string,
    recommendation: InspectionFinding["recommendation"]
  ): InspectionFinding {
    return { id: `f${++idCounter}`, category, item, severity, estimatedCost: cost, negotiationLeverage: leverage, description, recommendation };
  }

  // Roof
  if (age > 20) {
    findings.push(finding("Roof", "Roof — end of service life", "Critical", age > 30 ? 14000 : 9500,
      "High", `${age}-year-old roof is past typical 20-year lifespan. Missing shingles and granule loss observed.`, "Negotiate Credit"));
  } else if (age > 12) {
    findings.push(finding("Roof", "Roof — minor wear", "Minor", 850,
      "Low", "Roof has 8–10 years remaining. Isolated wear at ridge caps.", "Monitor"));
  }

  // HVAC
  if (age > 15) {
    findings.push(finding("HVAC", "HVAC system — aging equipment", age > 20 ? "Major" : "Minor",
      age > 20 ? 6500 : 1200, age > 20 ? "High" : "Medium",
      `HVAC system is ${age > 20 ? "overdue for replacement" : "approaching end of life"}. Last service date unknown.`,
      age > 20 ? "Negotiate Credit" : "Monitor"));
  }

  // Electrical
  if (p.yearBuilt < 1980) {
    findings.push(finding("Electrical", "Aluminum wiring detected", "Critical", 8500,
      "High", "Aluminum wiring in homes built before 1980 poses fire risk. Requires full remediation or COPALUM connectors.", "Require Repair"));
    findings.push(finding("Electrical", "Panel — no AFCI protection", "Major", 1800,
      "Medium", "Breaker panel lacks arc-fault circuit interrupters on bedroom circuits as required by current code.", "Negotiate Credit"));
  } else if (p.yearBuilt < 2000) {
    findings.push(finding("Electrical", "Panel — GFCI protection missing in wet areas", "Minor", 450,
      "Low", "Kitchen and bathrooms lack GFCI outlets as required by current code.", "Require Repair"));
  }

  // Plumbing
  if (p.yearBuilt < 1970) {
    findings.push(finding("Plumbing", "Galvanized supply lines", "Major", 5500,
      "High", "Original galvanized steel pipes are corroding. Water pressure reduced and discoloration present.", "Negotiate Credit"));
  } else if (p.yearBuilt < 1990) {
    findings.push(finding("Plumbing", "Water heater — end of life", "Minor", 1400,
      "Medium", "Water heater is 12+ years old and showing signs of sediment buildup.", "Negotiate Credit"));
  }

  // Foundation
  if (deterministicChoice([true, false, false], p.price) && age > 25) {
    findings.push(finding("Foundation", "Foundation — hairline cracks observed", "Major", 4500,
      "High", "Stair-step cracking in block foundation suggests differential settlement. Recommend structural engineer evaluation.", "Require Repair"));
  }

  // Moisture / Mold
  if (p.neighborhood.floodRisk === "High" || p.neighborhood.floodRisk === "Moderate") {
    findings.push(finding("Moisture", "Moisture intrusion in basement/crawlspace", "Major", 3200,
      "High", "Elevated moisture readings and efflorescence indicate water intrusion. Mold testing recommended.", "Negotiate Credit"));
  }

  // Windows
  if (age > 20) {
    findings.push(finding("Windows & Doors", "Dual-pane seal failure", "Minor", 2200,
      "Low", "Fog/condensation between panes on 6 of 14 windows. Energy efficiency reduced.", "Negotiate Credit"));
  }

  // Cosmetic
  findings.push(finding("Interior", "Interior paint — wear and minor damage", "Cosmetic", 1800,
    "Low", "Normal wear: scuffs, nail holes, and dated color choices throughout.", "Cosmetic Only"));
  if (age > 15) {
    findings.push(finding("Interior", "Flooring — carpet replacement", "Cosmetic", 3500,
      "Low", "Carpet throughout main level shows heavy wear and staining.", "Cosmetic Only"));
  }

  const totalCost = findings.reduce((s, f) => s + f.estimatedCost, 0);
  const criticalCount = findings.filter(f => f.severity === "Critical").length;
  const majorCount = findings.filter(f => f.severity === "Major").length;
  const minorCount = findings.filter(f => f.severity === "Minor").length;
  const cosmeticCount = findings.filter(f => f.severity === "Cosmetic").length;

  const overallRisk: "High" | "Moderate" | "Low" =
    criticalCount >= 2 ? "High" : criticalCount === 1 || majorCount >= 2 ? "Moderate" : "Low";

  const negotiationLeverageScore = Math.min(95, Math.round(
    (criticalCount * 30 + majorCount * 15 + minorCount * 5) / Math.max(1, findings.length) * 10
    + (totalCost / p.price) * 300
  ));

  const topActions: string[] = [];
  if (criticalCount > 0) topActions.push(`Request $${findings.filter(f => f.severity === "Critical").reduce((s, f) => s + f.estimatedCost, 0).toLocaleString()} credit for ${criticalCount} critical issue${criticalCount > 1 ? "s" : ""}`);
  if (majorCount > 0) topActions.push(`Negotiate on ${majorCount} major finding${majorCount > 1 ? "s" : ""} totaling $${findings.filter(f => f.severity === "Major").reduce((s, f) => s + f.estimatedCost, 0).toLocaleString()}`);
  topActions.push("Get 3 contractor quotes before requesting specific credit amounts");
  if (findings.some(f => f.item.includes("aluminum") || f.item.includes("Foundation"))) {
    topActions.push("Consider specialist inspections: structural engineer and licensed electrician");
  }

  return { findings, totalCost, criticalCount, majorCount, minorCount, cosmeticCount, overallRisk, negotiationLeverageScore, topActions };
}

// ── CLUE Engine ───────────────────────────────────────────────────────────

export function generateClue(p: Property): ClueReport {
  const age = 2025 - p.yearBuilt;
  const claims: ClueClaim[] = [];

  if (p.neighborhood.floodRisk === "High") {
    claims.push({ year: 2021, type: "Water Damage / Flood", amount: 28500, status: "Paid" });
    claims.push({ year: 2017, type: "Water Damage / Flood", amount: 14200, status: "Paid" });
  } else if (p.neighborhood.floodRisk === "Moderate") {
    claims.push({ year: 2022, type: "Water Damage", amount: 8900, status: "Paid" });
  }

  if (age > 20) {
    claims.push({ year: 2019, type: "Fire — Kitchen", amount: 11000, status: "Paid" });
  }

  if (p.daysOnMarket > 30) {
    claims.push({ year: 2023, type: "Wind / Hail", amount: 6400, status: "Paid" });
  }

  const totalPaid = claims.reduce((s, c) => s + (c.status === "Paid" ? c.amount : 0), 0);
  const claimCount = claims.length;

  const riskScore = Math.max(20, 100 - claimCount * 20 - (totalPaid > 20000 ? 20 : 0));
  const insurabilityRating: ClueReport["insurabilityRating"] =
    riskScore >= 80 ? "Excellent" : riskScore >= 65 ? "Good" : riskScore >= 50 ? "Fair" : "Difficult";

  const basePremium = Math.round(p.price * 0.006);
  const estimatedAnnualPremium = Math.round(basePremium * (claimCount > 1 ? 1.35 : claimCount === 1 ? 1.15 : 1.0) / 100) * 100;

  const redFlags: string[] = [];
  if (claimCount >= 2) redFlags.push("Multiple claims — some insurers may decline coverage");
  if (claims.some(c => c.type.includes("Flood"))) redFlags.push("Flood claims require separate NFIP or private flood policy");
  if (totalPaid > 25000) redFlags.push("High aggregate payout — verify current insurability before closing");

  const notes = claimCount === 0
    ? "No claims history found in CLUE database for this property. Clean record."
    : `${claimCount} claim${claimCount > 1 ? "s" : ""} totaling $${totalPaid.toLocaleString()} in last 7 years.`;

  return { claims, totalClaims: claimCount, totalPaid, riskScore, insurabilityRating, estimatedAnnualPremium, redFlags, notes };
}

// ── Title Engine ──────────────────────────────────────────────────────────

export function generateTitle(p: Property): TitleReport {
  const age = 2025 - p.yearBuilt;
  const ownershipHistory = [
    { year: p.yearBuilt, owner: "Original Developer / Builder", price: Math.round(p.price * 0.18) },
    ...(age > 20 ? [{ year: p.yearBuilt + 8, owner: "First Buyer", price: Math.round(p.price * 0.38) }] : []),
    ...(age > 10 ? [{ year: 2025 - Math.round(age * 0.4), owner: "Current Owner", price: Math.round(p.price * 0.72) }] : []),
  ];
  const yearsCurrentOwner = age > 10 ? Math.round(age * 0.4) : age;

  const liens: TitleReport["liens"] = [];
  if (p.daysOnMarket > 45) {
    liens.push({ type: "Mortgage Lien", amount: Math.round(p.price * 0.62), status: "Active — will be released at closing" });
  } else {
    liens.push({ type: "Mortgage Lien", amount: Math.round(p.price * 0.55), status: "Active — will be released at closing" });
  }

  const issues: TitleIssue[] = [];
  if (p.yearBuilt < 1980) {
    issues.push({
      type: "Survey Gap",
      severity: "Minor",
      description: "Property survey is from 1994 — may not reflect current encroachments or easements.",
      resolution: "Order new boundary survey ($400–800). Recommend ALTA survey for older properties.",
    });
  }
  if (deterministicChoice([true, false, false, false], p.price + 1)) {
    issues.push({
      type: "HOA Lien Risk",
      severity: "Concern",
      description: `HOA for ${p.neighborhood.name} has recorded past liens for delinquent dues. Verify current account standing.`,
      resolution: "Request HOA estoppel letter confirming no outstanding dues or violations.",
    });
  }

  const titleGrade: TitleReport["titleGrade"] =
    issues.some(i => i.severity === "Blocking") ? "Problematic" :
    issues.some(i => i.severity === "Concern") ? "Issues Found" :
    issues.length > 0 ? "Minor Issues" : "Clean";

  const titleInsuranceCost = Math.round(p.price * 0.004 / 50) * 50;

  const recommendation =
    titleGrade === "Clean" ? "Title appears clean. Standard owner's title insurance policy recommended." :
    titleGrade === "Minor Issues" ? "Minor issues identified — resolve before closing. Owner's title insurance is essential." :
    "Issues found require resolution with title company before closing can proceed.";

  return { ownershipHistory, yearsCurrentOwner, liens, issues, titleGrade, titleInsuranceCost, recommendation };
}

// ── Environmental Engine ──────────────────────────────────────────────────

export function generateEnvironmental(p: Property): EnvironmentalReport {
  const age = 2025 - p.yearBuilt;

  const hazards: EnvironmentalHazard[] = [
    {
      name: "Flood Zone (FEMA)",
      level: p.neighborhood.floodRisk === "High" ? "Very High" : p.neighborhood.floodRisk === "Moderate" ? "Moderate" : "Low",
      detail: p.neighborhood.floodRisk === "High"
        ? "FEMA Zone AE — 1% annual flood probability. Flood insurance REQUIRED by lenders."
        : p.neighborhood.floodRisk === "Moderate"
        ? "FEMA Zone X (shaded) — 0.2% annual probability. Flood insurance strongly recommended."
        : "FEMA Zone X — minimal flood hazard. Standard homeowner's policy typically sufficient.",
      action: p.neighborhood.floodRisk === "High"
        ? "Budget $1,500–$3,500/yr for NFIP flood insurance. Verify elevation certificate."
        : p.neighborhood.floodRisk === "Moderate"
        ? "Get flood insurance quote. Private market often cheaper than NFIP."
        : "No flood insurance required, but consider for peace of mind.",
      icon: "🌊",
    },
    {
      name: "Lead Paint Risk",
      level: age > 47 ? "High" : age > 27 ? "Moderate" : "None",
      detail: age > 47
        ? "Built before 1978 — federal law requires lead paint disclosure. High probability of lead-based paint present."
        : age > 27
        ? "Built before 1998 — minor lead paint risk from renovation debris if older layers disturbed."
        : "Built after 1998 — lead paint not a concern under normal conditions.",
      action: age > 47
        ? "Order lead paint inspection ($300–500). Required disclosure by seller. Negotiate remediation if found."
        : age > 27
        ? "Use certified contractors for any renovation work that disturbs painted surfaces."
        : "No action required.",
      icon: "🎨",
    },
    {
      name: "Radon (EPA Zone)",
      level: deterministicChoice(["Low", "Moderate", "High"] as HazardLevel[], p.price + 2) as HazardLevel,
      detail: "Radon is a colorless, odorless radioactive gas — leading cause of lung cancer after smoking. Short-term tests take 48–96 hours.",
      action: "Order radon test during inspection period ($150–200). If ≥4 pCi/L, negotiate mitigation system (~$800–2,000).",
      icon: "☢️",
    },
    {
      name: "Wildfire Risk",
      level: ["Austin", "Denver", "Las Vegas", "Dallas"].includes(p.city) ? "Moderate" : "Low",
      detail: ["Austin", "Denver", "Las Vegas", "Dallas"].includes(p.city)
        ? "Property is within 5 miles of WUI (Wildland-Urban Interface). Defensible space and ember-resistant venting recommended."
        : "Low wildfire risk for this location based on vegetation and proximity to wildland areas.",
      action: ["Austin", "Denver", "Las Vegas", "Dallas"].includes(p.city)
        ? "Verify homeowner's insurance covers wildfire. Some insurers are exiting high-risk markets."
        : "No action required — standard policy covers structure fire.",
      icon: "🔥",
    },
    {
      name: "Earthquake Risk",
      level: "Low",
      detail: "Property is not in a high seismic hazard zone per USGS National Seismic Hazard Map.",
      action: "Standard homeowner's policy does not cover earthquake damage. Consider adding earthquake rider if concerned.",
      icon: "🌍",
    },
    {
      name: "Superfund / EPA Sites",
      level: deterministicChoice(["None", "None", "None", "Low"] as HazardLevel[], p.price + 3) as HazardLevel,
      detail: deterministicChoice(["None", "None", "None", "Low"] as HazardLevel[], p.price + 3) === "Low"
        ? "One EPA Superfund site within 1.5 miles — remediation completed 2018, no active health advisory."
        : "No EPA Superfund sites or active Brownfield remediation projects within 1 mile of property.",
      action: deterministicChoice(["None", "None", "None", "Low"] as HazardLevel[], p.price + 3) === "Low"
        ? "Review EPA site status at epa.gov/superfund. Request Phase I Environmental Site Assessment if concerned."
        : "No action required.",
      icon: "⚠️",
    },
  ];

  const riskMap: Record<HazardLevel, number> = { None: 0, Low: 10, Moderate: 25, High: 50, "Very High": 75 };
  const overallRiskScore = Math.min(100, hazards.reduce((s, h) => s + riskMap[h.level], 0));

  const highHazards = hazards.filter(h => h.level === "High" || h.level === "Very High");
  const topConcerns = highHazards.map(h => h.name);
  if (topConcerns.length === 0) topConcerns.push("No critical environmental concerns identified");

  const insuranceImpact = highHazards.length >= 2
    ? "Multiple high-risk hazards may significantly impact insurance availability and cost. Get quotes early."
    : hazards.some(h => h.level === "High" || h.level === "Very High")
    ? "One or more hazards may require specialty insurance coverage. Budget accordingly."
    : "Standard homeowner's policy should be obtainable at typical rates for this property.";

  return { hazards, overallRiskScore, insuranceImpact, topConcerns };
}

// ── Full Report ───────────────────────────────────────────────────────────

export function generateDueDiligenceReport(p: Property): DueDiligenceReport {
  const inspection = generateInspection(p);
  const clue = generateClue(p);
  const title = generateTitle(p);
  const environmental = generateEnvironmental(p);

  const checklist = [
    { task: "Hire licensed home inspector", daysFromAcceptance: 1, critical: true },
    { task: "Order radon test", daysFromAcceptance: 2, critical: false },
    { task: "Request CLUE report from seller", daysFromAcceptance: 2, critical: true },
    { task: "Order title search", daysFromAcceptance: 2, critical: true },
    { task: "Verify flood zone and get insurance quote", daysFromAcceptance: 3, critical: true },
    { task: "Check lead paint disclosure (pre-1978 homes)", daysFromAcceptance: 3, critical: p.yearBuilt < 1978 },
    { task: "Review HOA docs and meeting minutes (if applicable)", daysFromAcceptance: 4, critical: (p.neighborhood.hoaFee ?? 0) > 0 },
    { task: "Get homeowner's insurance quotes (3 minimum)", daysFromAcceptance: 4, critical: true },
    { task: "Review inspection report with agent", daysFromAcceptance: 6, critical: true },
    { task: "Submit inspection repair request / credit", daysFromAcceptance: 8, critical: true },
    { task: "Order appraisal (lender will schedule)", daysFromAcceptance: 5, critical: true },
    { task: "Review title commitment", daysFromAcceptance: 10, critical: true },
    { task: "Final walkthrough", daysFromAcceptance: -1, critical: true }, // day before close
  ];

  return {
    property: p,
    inspection,
    clue,
    title,
    environmental,
    dueDiligencePeriodDays: 10,
    checklist,
  };
}
