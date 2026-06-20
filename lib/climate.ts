import { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type RiskLevel = "Minimal" | "Low" | "Moderate" | "High" | "Severe" | "Extreme";
export type HazardType = "Flood" | "Wildfire" | "Hurricane" | "Tornado" | "Earthquake" | "Heat" | "Winter Storm" | "Drought" | "Hail" | "Coastal Erosion";
export type InsuranceTrend = "Stable" | "Rising" | "Rapid Rise" | "Crisis" | "Non-Renewal Risk";

export interface HazardScore {
  hazard: HazardType;
  level: RiskLevel;
  score: number;          // 0–100
  trend: "Improving" | "Stable" | "Worsening" | "Rapidly Worsening";
  annualProbability: number;   // % chance of event in any given year
  historicalEvents: string[];  // recent notable events
  notes: string;
}

export interface FloodDetail {
  femaZone: string;
  zoneName: string;
  annualFloodChance: number;   // %
  baseFloodElevation: number | null;  // ft
  requiredInsurance: boolean;
  nfipAvailable: boolean;
  privateMktAvailable: boolean;
  annualPremiumEst: number;
  thirtyYearFloodChance: number;  // %
  seaLevelRiseRisk: "None" | "Low" | "Moderate" | "High";
  stormSurgeRisk: "None" | "Low" | "Moderate" | "High";
  projectedChangePct: number;   // % increase in flood risk by 2050
}

export interface WildfireDetail {
  fhsz: "None" | "Moderate" | "High" | "Very High" | "Extreme";   // Fire Hazard Severity Zone
  wuiZone: boolean;              // Wildland-Urban Interface
  emberRisk: "Low" | "Moderate" | "High";
  fireDepartmentDistance: number;  // miles
  hydrantAccess: boolean;
  defensibleSpace: boolean;
  vegetationDensity: "Low" | "Moderate" | "High" | "Very High";
  annualAcresBurned: number;     // county avg
  notes: string;
}

export interface InsuranceImpact {
  category: string;
  currentAnnualEst: number;
  projectedAnnualEst2030: number;
  projectedAnnualEst2040: number;
  trend: InsuranceTrend;
  availabilityRisk: "Stable" | "Reduced Options" | "Difficult" | "May Become Unavailable";
  notes: string;
}

export interface ResilienceUpgrade {
  upgrade: string;
  category: "Structural" | "Systems" | "Landscaping" | "Energy" | "Emergency Prep";
  estimatedCost: number;
  annualSavings: number;
  paybackYears: number;
  insuranceDiscount: number;   // % discount on premium
  hazardsAddressed: HazardType[];
  diy: boolean;
  priority: "Critical" | "High" | "Medium" | "Nice-to-Have";
}

export interface ClimateProjection {
  metric: string;
  baseline: string;
  projected2030: string;
  projected2050: string;
  trend: "Improving" | "Stable" | "Worsening" | "Rapidly Worsening";
  source: string;
}

export interface PropertyValueImpact {
  scenario: string;
  timeframe: string;
  estimatedImpact: number;   // % change to property value
  probability: string;
  notes: string;
}

export interface ClimateReport {
  property: Property;
  overallRiskScore: number;     // 0–100 (100 = most risk)
  overallRiskLevel: RiskLevel;
  primaryHazards: HazardScore[];
  floodDetail: FloodDetail;
  wildfireDetail: WildfireDetail;
  insuranceImpacts: InsuranceImpact[];
  totalInsuranceEst: number;
  resilienceUpgrades: ResilienceUpgrade[];
  climateProjections: ClimateProjection[];
  propertyValueImpacts: PropertyValueImpact[];
  aiInsights: string[];
  redFlags: string[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

function pseudo(p: Property, offset = 0): number {
  const s = p.price + p.sqft + p.beds * 1000 + offset;
  return ((s * 9301 + 49297) % 233280) / 233280;
}

function scoreToLevel(score: number): RiskLevel {
  if (score < 10) return "Minimal";
  if (score < 25) return "Low";
  if (score < 45) return "Moderate";
  if (score < 65) return "High";
  if (score < 82) return "Severe";
  return "Extreme";
}

// ── State Climate Profiles ────────────────────────────────────────────────

interface StateProfile {
  primaryHazards: HazardType[];
  floodBase: number;
  wildfireBase: number;
  hurricaneBase: number;
  tornadoBase: number;
  heatBase: number;
  winterBase: number;
  hailBase: number;
  earthquakeBase: number;
  seaLevelRise: FloodDetail["seaLevelRiseRisk"];
  insuranceTrend: InsuranceTrend;
  insuranceCrisis: boolean;
}

const STATE_PROFILES: Record<string, StateProfile> = {
  TX: { primaryHazards: ["Tornado", "Hail", "Flood", "Heat", "Hurricane"], floodBase: 35, wildfireBase: 20, hurricaneBase: 25, tornadoBase: 55, heatBase: 60, winterBase: 15, hailBase: 65, earthquakeBase: 5, seaLevelRise: "Low", insuranceTrend: "Rapid Rise", insuranceCrisis: false },
  TN: { primaryHazards: ["Tornado", "Flood", "Winter Storm"], floodBase: 30, wildfireBase: 10, hurricaneBase: 5, tornadoBase: 45, heatBase: 35, winterBase: 30, hailBase: 40, earthquakeBase: 10, seaLevelRise: "None", insuranceTrend: "Rising", insuranceCrisis: false },
  CO: { primaryHazards: ["Wildfire", "Hail", "Winter Storm", "Drought"], floodBase: 15, wildfireBase: 65, hurricaneBase: 0, tornadoBase: 20, heatBase: 30, winterBase: 55, hailBase: 55, earthquakeBase: 15, seaLevelRise: "None", insuranceTrend: "Rapid Rise", insuranceCrisis: false },
  FL: { primaryHazards: ["Hurricane", "Flood", "Heat", "Coastal Erosion"], floodBase: 55, wildfireBase: 20, hurricaneBase: 75, tornadoBase: 30, heatBase: 70, winterBase: 5, hailBase: 35, earthquakeBase: 2, seaLevelRise: "High", insuranceTrend: "Crisis", insuranceCrisis: true },
  NC: { primaryHazards: ["Hurricane", "Flood", "Tornado"], floodBase: 40, wildfireBase: 15, hurricaneBase: 50, tornadoBase: 35, heatBase: 40, winterBase: 20, hailBase: 35, earthquakeBase: 5, seaLevelRise: "Moderate", insuranceTrend: "Rising", insuranceCrisis: false },
  GA: { primaryHazards: ["Tornado", "Flood", "Hurricane"], floodBase: 30, wildfireBase: 15, hurricaneBase: 30, tornadoBase: 40, heatBase: 50, winterBase: 15, hailBase: 35, earthquakeBase: 5, seaLevelRise: "Low", insuranceTrend: "Rising", insuranceCrisis: false },
  NV: { primaryHazards: ["Heat", "Drought", "Wildfire"], floodBase: 10, wildfireBase: 40, hurricaneBase: 0, tornadoBase: 5, heatBase: 80, winterBase: 20, hailBase: 15, earthquakeBase: 25, seaLevelRise: "None", insuranceTrend: "Rising", insuranceCrisis: false },
  MN: { primaryHazards: ["Winter Storm", "Tornado", "Hail"], floodBase: 25, wildfireBase: 10, hurricaneBase: 0, tornadoBase: 45, heatBase: 20, winterBase: 70, hailBase: 45, earthquakeBase: 3, seaLevelRise: "None", insuranceTrend: "Stable", insuranceCrisis: false },
  AZ: { primaryHazards: ["Heat", "Drought", "Wildfire", "Flood"], floodBase: 20, wildfireBase: 45, hurricaneBase: 0, tornadoBase: 10, heatBase: 85, winterBase: 10, hailBase: 20, earthquakeBase: 15, seaLevelRise: "None", insuranceTrend: "Rising", insuranceCrisis: false },
  CA: { primaryHazards: ["Wildfire", "Earthquake", "Drought", "Flood"], floodBase: 30, wildfireBase: 80, hurricaneBase: 0, tornadoBase: 5, heatBase: 50, winterBase: 10, hailBase: 10, earthquakeBase: 70, seaLevelRise: "Moderate", insuranceTrend: "Crisis", insuranceCrisis: true },
  WA: { primaryHazards: ["Earthquake", "Wildfire", "Flood", "Winter Storm"], floodBase: 30, wildfireBase: 40, hurricaneBase: 0, tornadoBase: 5, heatBase: 25, winterBase: 35, hailBase: 15, earthquakeBase: 55, seaLevelRise: "Low", insuranceTrend: "Rising", insuranceCrisis: false },
};

const DEFAULT_PROFILE: StateProfile = {
  primaryHazards: ["Flood", "Tornado"],
  floodBase: 25, wildfireBase: 15, hurricaneBase: 10, tornadoBase: 25,
  heatBase: 30, winterBase: 25, hailBase: 30, earthquakeBase: 8,
  seaLevelRise: "None", insuranceTrend: "Stable", insuranceCrisis: false,
};

// ── Hazard Scores ──────────────────────────────────────────────────────────

function buildHazardScores(p: Property, profile: StateProfile): HazardScore[] {
  const r = pseudo(p, 10);
  const jitter = (base: number, offset: number) => Math.min(100, Math.max(0, Math.round(base + (pseudo(p, offset) - 0.5) * 20)));

  const HAZARD_DATA: Record<HazardType, { base: number; offset: number; events: string[]; note: string }> = {
    Flood: { base: profile.floodBase, offset: 20, events: ["2021 flooding events", "Hurricane remnants", "Rapid snowmelt"], note: "Flash flooding risk elevated by increased precipitation intensity." },
    Wildfire: { base: profile.wildfireBase, offset: 30, events: ["2020 wildfire season", "2022 regional fires", "Ongoing drought conditions"], note: "Risk increasing due to drought, heat, and WUI expansion." },
    Hurricane: { base: profile.hurricaneBase, offset: 40, events: ["2017 Harvey/Irma", "2018 Michael/Florence", "2022 Ian"], note: "Atlantic hurricane season intensity is trending upward." },
    Tornado: { base: profile.tornadoBase, offset: 50, events: ["Tornado alley expansion", "2021 December outbreak", "Spring severe weather"], note: "Tornado alley is shifting eastward as climate patterns shift." },
    Earthquake: { base: profile.earthquakeBase, offset: 60, events: ["Regional fault activity", "Historic seismic events"], note: "Seismic risk is relatively stable — driven by geology." },
    Heat: { base: profile.heatBase, offset: 70, events: ["2023 record heat dome", "Urban heat island effect", "Extended heat waves"], note: "Extreme heat days are increasing across nearly all US metros." },
    "Winter Storm": { base: profile.winterBase, offset: 80, events: ["2021 Texas winter storm", "Polar vortex events", "Ice storms"], note: "Paradoxically, climate change is increasing winter storm volatility." },
    Drought: { base: Math.round((profile.heatBase + profile.wildfireBase) / 2.5), offset: 90, events: ["Megadrought conditions", "Reduced snowpack", "Aquifer depletion"], note: "Western drought conditions have become semi-permanent in some regions." },
    Hail: { base: profile.hailBase, offset: 100, events: ["Hail alley storm seasons", "Large-diameter hail events", "Crop and roof damage"], note: "Hail storms are increasing in frequency and severity." },
    "Coastal Erosion": { base: profile.seaLevelRise === "High" ? 60 : profile.seaLevelRise === "Moderate" ? 30 : 5, offset: 110, events: ["Sea level rise acceleration", "Storm surge damage", "Dune loss"], note: "Coastal erosion is accelerating as sea levels rise." },
  };

  return profile.primaryHazards.slice(0, 6).map(hazard => {
    const data = HAZARD_DATA[hazard];
    const score = jitter(data.base, data.offset);
    const trend = score > 60 ? "Rapidly Worsening" : score > 40 ? "Worsening" : score > 20 ? "Stable" : "Improving";
    return {
      hazard,
      level: scoreToLevel(score),
      score,
      trend,
      annualProbability: +(score / 8).toFixed(1),
      historicalEvents: data.events,
      notes: data.note,
    };
  });
}

// ── Flood Detail ───────────────────────────────────────────────────────────

function buildFloodDetail(p: Property, profile: StateProfile): FloodDetail {
  const floodScore = profile.floodBase;
  const femaZone = floodScore >= 55 ? "AE" : floodScore >= 35 ? "A" : floodScore >= 20 ? "B" : "X";
  const ZONE_NAMES: Record<string, string> = {
    AE: "Special Flood Hazard Area (100-yr floodplain, BFE established)",
    A: "Special Flood Hazard Area (100-yr floodplain, no BFE)",
    B: "Moderate Flood Hazard (100–500 yr floodplain)",
    X: "Minimal Flood Hazard (outside 500-yr floodplain)",
  };
  const required = femaZone === "AE" || femaZone === "A";
  const annualChance = femaZone === "AE" ? 1.0 : femaZone === "A" ? 1.0 : femaZone === "B" ? 0.2 : 0.1;
  const thirtyYr = +(1 - Math.pow(1 - annualChance / 100, 30)).toFixed(3) * 100;
  const basePremium = required ? Math.round(1800 + pseudo(p, 200) * 2400) : Math.round(400 + pseudo(p, 200) * 600);

  return {
    femaZone,
    zoneName: ZONE_NAMES[femaZone],
    annualFloodChance: annualChance,
    baseFloodElevation: required ? Math.round(8 + pseudo(p, 210) * 12) : null,
    requiredInsurance: required,
    nfipAvailable: true,
    privateMktAvailable: femaZone !== "AE",
    annualPremiumEst: basePremium,
    thirtyYearFloodChance: Math.round(thirtyYr),
    seaLevelRiseRisk: profile.seaLevelRise,
    stormSurgeRisk: profile.hurricaneBase >= 50 ? "High" : profile.hurricaneBase >= 25 ? "Moderate" : "None",
    projectedChangePct: Math.round(15 + pseudo(p, 220) * 40),
  };
}

// ── Wildfire Detail ────────────────────────────────────────────────────────

function buildWildfireDetail(p: Property, profile: StateProfile): WildfireDetail {
  const score = profile.wildfireBase;
  const fhsz = score >= 70 ? "Extreme" : score >= 50 ? "Very High" : score >= 30 ? "High" : score >= 15 ? "Moderate" : "None";
  return {
    fhsz: fhsz as WildfireDetail["fhsz"],
    wuiZone: score >= 35,
    emberRisk: score >= 60 ? "High" : score >= 30 ? "Moderate" : "Low",
    fireDepartmentDistance: +(0.5 + pseudo(p, 230) * 6).toFixed(1),
    hydrantAccess: pseudo(p, 240) > 0.3,
    defensibleSpace: pseudo(p, 250) > 0.5,
    vegetationDensity: score >= 60 ? "Very High" : score >= 40 ? "High" : score >= 20 ? "Moderate" : "Low",
    annualAcresBurned: Math.round(score * 150 * (1 + pseudo(p, 260))),
    notes: score >= 50
      ? "High wildfire risk — consider Class A roofing, ember-resistant vents, and 30-ft defensible space."
      : score >= 25
      ? "Moderate wildfire exposure — basic home hardening measures recommended."
      : "Low wildfire risk — standard homeowner insurance typically covers fire.",
  };
}

// ── Insurance Impacts ─────────────────────────────────────────────────────

function buildInsuranceImpacts(p: Property, profile: StateProfile): InsuranceImpact[] {
  const homeValue = p.price;
  const baseHomeowner = Math.round(homeValue * 0.004 * (profile.hurricaneBase >= 50 ? 1.6 : profile.wildfireBase >= 50 ? 1.4 : 1.0));
  const baseFlood = buildFloodDetail(p, profile).annualPremiumEst;
  const baseWind = profile.hurricaneBase >= 50 ? Math.round(homeValue * 0.008) : 0;
  const baseEarthquake = profile.earthquakeBase >= 40 ? Math.round(homeValue * 0.003) : 0;

  const trendMult2030: Record<InsuranceTrend, number> = { Stable: 1.15, Rising: 1.35, "Rapid Rise": 1.65, Crisis: 2.10, "Non-Renewal Risk": 2.5 };
  const trendMult2040: Record<InsuranceTrend, number> = { Stable: 1.30, Rising: 1.70, "Rapid Rise": 2.40, Crisis: 3.20, "Non-Renewal Risk": 4.0 };

  const trend = profile.insuranceTrend;
  const avail: InsuranceImpact["availabilityRisk"] = profile.insuranceCrisis ? "Difficult" : trend === "Rapid Rise" ? "Reduced Options" : "Stable";

  const items: InsuranceImpact[] = [
    {
      category: "Homeowner's Insurance",
      currentAnnualEst: baseHomeowner,
      projectedAnnualEst2030: Math.round(baseHomeowner * trendMult2030[trend]),
      projectedAnnualEst2040: Math.round(baseHomeowner * trendMult2040[trend]),
      trend,
      availabilityRisk: avail,
      notes: profile.insuranceCrisis
        ? "Market is in crisis — multiple carriers have exited or non-renewed policies. State insurer of last resort may be only option."
        : "Premiums rising due to increased catastrophe losses and reinsurance costs.",
    },
    {
      category: "Flood Insurance (NFIP)",
      currentAnnualEst: baseFlood,
      projectedAnnualEst2030: Math.round(baseFlood * 1.40),
      projectedAnnualEst2040: Math.round(baseFlood * 1.90),
      trend: "Rising",
      availabilityRisk: "Stable",
      notes: "NFIP Risk Rating 2.0 has significantly increased premiums for high-risk zones. Private market alternatives may offer savings.",
    },
  ];

  if (baseWind > 0) {
    items.push({
      category: "Wind / Hurricane Insurance",
      currentAnnualEst: baseWind,
      projectedAnnualEst2030: Math.round(baseWind * trendMult2030[trend]),
      projectedAnnualEst2040: Math.round(baseWind * trendMult2040[trend]),
      trend,
      availabilityRisk: profile.insuranceCrisis ? "May Become Unavailable" : avail,
      notes: "Separate wind policy required in many coastal states. Deductibles often 2–5% of insured value for named storms.",
    });
  }

  if (baseEarthquake > 0) {
    items.push({
      category: "Earthquake Insurance",
      currentAnnualEst: baseEarthquake,
      projectedAnnualEst2030: Math.round(baseEarthquake * 1.20),
      projectedAnnualEst2040: Math.round(baseEarthquake * 1.40),
      trend: "Stable",
      availabilityRisk: "Stable",
      notes: "Earthquake coverage has very high deductibles (10–25% of insured value). CEA in CA offers more affordable options.",
    });
  }

  return items;
}

// ── Resilience Upgrades ────────────────────────────────────────────────────

function buildResilienceUpgrades(p: Property, profile: StateProfile): ResilienceUpgrade[] {
  const all: ResilienceUpgrade[] = [
    {
      upgrade: "Impact-Resistant Roofing (Class 4 Hail)",
      category: "Structural",
      estimatedCost: Math.round(p.price * 0.015),
      annualSavings: Math.round(p.price * 0.004 * 0.20),
      paybackYears: 12,
      insuranceDiscount: 20,
      hazardsAddressed: ["Hail", "Hurricane", "Wildfire"],
      diy: false,
      priority: "High",
    },
    {
      upgrade: "Hurricane/Storm Shutters or Impact Windows",
      category: "Structural",
      estimatedCost: Math.round(p.sqft * 12),
      annualSavings: Math.round(p.price * 0.006 * 0.25),
      paybackYears: 15,
      insuranceDiscount: 25,
      hazardsAddressed: ["Hurricane", "Hail", "Tornado"],
      diy: false,
      priority: profile.hurricaneBase >= 50 ? "Critical" : "Medium",
    },
    {
      upgrade: "Whole-Home Generator (22kW)",
      category: "Systems",
      estimatedCost: 12500,
      annualSavings: 800,
      paybackYears: 16,
      insuranceDiscount: 0,
      hazardsAddressed: ["Hurricane", "Winter Storm", "Heat"],
      diy: false,
      priority: "High",
    },
    {
      upgrade: "Sump Pump with Battery Backup",
      category: "Systems",
      estimatedCost: 2800,
      annualSavings: 400,
      paybackYears: 7,
      insuranceDiscount: 5,
      hazardsAddressed: ["Flood"],
      diy: false,
      priority: profile.floodBase >= 35 ? "Critical" : "Medium",
    },
    {
      upgrade: "Defensible Space Landscaping (30-ft zone)",
      category: "Landscaping",
      estimatedCost: 3500,
      annualSavings: Math.round(p.price * 0.004 * 0.15),
      paybackYears: 10,
      insuranceDiscount: 15,
      hazardsAddressed: ["Wildfire"],
      diy: true,
      priority: profile.wildfireBase >= 40 ? "Critical" : "Nice-to-Have",
    },
    {
      upgrade: "Roof Vents — Ember-Resistant (InteguVent)",
      category: "Structural",
      estimatedCost: 1800,
      annualSavings: 200,
      paybackYears: 9,
      insuranceDiscount: 8,
      hazardsAddressed: ["Wildfire"],
      diy: false,
      priority: profile.wildfireBase >= 40 ? "High" : "Nice-to-Have",
    },
    {
      upgrade: "Seismic Retrofitting (Cripple Wall Bolting)",
      category: "Structural",
      estimatedCost: 7500,
      annualSavings: 300,
      paybackYears: 25,
      insuranceDiscount: 10,
      hazardsAddressed: ["Earthquake"],
      diy: false,
      priority: profile.earthquakeBase >= 40 ? "Critical" : "Nice-to-Have",
    },
    {
      upgrade: "Rooftop Solar + Battery Storage (10kWh)",
      category: "Energy",
      estimatedCost: 28000,
      annualSavings: 2400,
      paybackYears: 12,
      insuranceDiscount: 0,
      hazardsAddressed: ["Heat", "Winter Storm"],
      diy: false,
      priority: "Medium",
    },
    {
      upgrade: "72-Hour Emergency Supply Kit + Water Storage",
      category: "Emergency Prep",
      estimatedCost: 800,
      annualSavings: 0,
      paybackYears: 99,
      insuranceDiscount: 0,
      hazardsAddressed: ["Hurricane", "Tornado", "Winter Storm", "Earthquake"],
      diy: true,
      priority: "High",
    },
    {
      upgrade: "French Drain System + Grading",
      category: "Landscaping",
      estimatedCost: 5500,
      annualSavings: 600,
      paybackYears: 9,
      insuranceDiscount: 5,
      hazardsAddressed: ["Flood"],
      diy: false,
      priority: profile.floodBase >= 30 ? "High" : "Medium",
    },
  ];

  // Prioritize based on state profile
  return all
    .filter(u => {
      const relevant = u.hazardsAddressed.some(h => profile.primaryHazards.includes(h));
      return relevant || u.priority === "Critical" || u.priority === "High";
    })
    .sort((a, b) => {
      const order = { Critical: 0, High: 1, Medium: 2, "Nice-to-Have": 3 };
      return order[a.priority] - order[b.priority];
    })
    .slice(0, 8);
}

// ── Climate Projections ────────────────────────────────────────────────────

function buildProjections(p: Property, profile: StateProfile): ClimateProjection[] {
  return [
    {
      metric: "Extreme Heat Days (>95°F)",
      baseline: profile.heatBase >= 60 ? "45–65 days/yr" : profile.heatBase >= 30 ? "15–30 days/yr" : "5–15 days/yr",
      projected2030: profile.heatBase >= 60 ? "60–80 days/yr" : profile.heatBase >= 30 ? "25–45 days/yr" : "10–25 days/yr",
      projected2050: profile.heatBase >= 60 ? "80–110 days/yr" : profile.heatBase >= 30 ? "40–65 days/yr" : "20–40 days/yr",
      trend: "Worsening",
      source: "NOAA / Climate Central",
    },
    {
      metric: "Annual Precipitation Variability",
      baseline: "±10–15% from historical avg",
      projected2030: "±18–25% from historical avg",
      projected2050: "±25–40% from historical avg",
      trend: "Worsening",
      source: "IPCC AR6 / NOAA",
    },
    {
      metric: "1-in-100-Year Flood Frequency",
      baseline: "Once per 100 years (1% annual)",
      projected2030: "Once per 65–80 years",
      projected2050: "Once per 40–55 years",
      trend: "Rapidly Worsening",
      source: "FEMA / First Street Foundation",
    },
    {
      metric: "Wildfire Season Length",
      baseline: profile.wildfireBase >= 40 ? "5–6 months" : "3–4 months",
      projected2030: profile.wildfireBase >= 40 ? "7–8 months" : "4–5 months",
      projected2050: profile.wildfireBase >= 40 ? "9–11 months (near year-round)" : "5–7 months",
      trend: profile.wildfireBase >= 40 ? "Rapidly Worsening" : "Worsening",
      source: "US Forest Service / Climate Analytics",
    },
    {
      metric: "Sea Level Rise (relevant coastal areas)",
      baseline: profile.seaLevelRise !== "None" ? "+0.1 ft since 1990" : "N/A (inland)",
      projected2030: profile.seaLevelRise !== "None" ? "+0.3–0.5 ft above baseline" : "N/A (inland)",
      projected2050: profile.seaLevelRise !== "None" ? "+0.7–1.5 ft above baseline" : "N/A (inland)",
      trend: profile.seaLevelRise === "High" ? "Rapidly Worsening" : profile.seaLevelRise !== "None" ? "Worsening" : "Stable",
      source: "NOAA / NASA Sea Level Change",
    },
    {
      metric: "Home Insurance Availability",
      baseline: "Competitive market with multiple carriers",
      projected2030: profile.insuranceCrisis ? "Significant market contraction, 2–3× premium increases" : "Reduced carrier options, 30–60% premium rise",
      projected2050: profile.insuranceCrisis ? "Potential market failure in high-risk areas" : "Ongoing premium pressure, possible coverage gaps",
      trend: profile.insuranceTrend === "Crisis" ? "Rapidly Worsening" : "Worsening",
      source: "Swiss Re / S&P Global / State Insurance Commissioners",
    },
  ];
}

// ── Property Value Impacts ────────────────────────────────────────────────

function buildValueImpacts(p: Property, profile: StateProfile): PropertyValueImpact[] {
  return [
    {
      scenario: "Insurance premium doubling",
      timeframe: "2030–2035",
      estimatedImpact: -5,
      probability: "High (70%+)",
      notes: "Higher carrying costs reduce affordability and dampen demand, compressing prices in risk-exposed markets.",
    },
    {
      scenario: "Lender risk re-pricing (flood/fire zones)",
      timeframe: "2028–2035",
      estimatedImpact: -8,
      probability: "Moderate (40–60%)",
      notes: "If major lenders stop originating in high-risk zones or require larger down payments, buyer pool shrinks significantly.",
    },
    {
      scenario: `Major ${profile.primaryHazards[0]} event damages property`,
      timeframe: "Any year",
      estimatedImpact: -15,
      probability: `${Math.round(profile.floodBase / 8 + profile.hurricaneBase / 10 + profile.wildfireBase / 10)}% (next 10 yrs)`,
      notes: "Direct damage plus neighborhood stigma effect. Properties in affected areas can see 10–20% value drag.",
    },
    {
      scenario: "Climate migration inflow (safer climate destination)",
      timeframe: "2025–2040",
      estimatedImpact: profile.heatBase < 40 && profile.floodBase < 30 ? 8 : -3,
      probability: "Moderate (35–55%)",
      notes: profile.heatBase < 40 && profile.floodBase < 30
        ? "Lower-risk markets may benefit from climate migration inflows, supporting property values."
        : "High-risk areas may experience net outmigration as climate risks become more salient to buyers.",
    },
    {
      scenario: "Resilience upgrades complete (hardened home)",
      timeframe: "1–3 years",
      estimatedImpact: 4,
      probability: "High (75%+)",
      notes: "Homes with documented resilience upgrades (impact windows, generators, fire hardening) increasingly command premiums in risk markets.",
    },
  ];
}

// ── Insights & Flags ──────────────────────────────────────────────────────

function buildInsights(p: Property, profile: StateProfile, report: Partial<ClimateReport>): string[] {
  const insights: string[] = [];
  if (report.overallRiskScore! >= 55) insights.push(`Overall climate risk score of ${report.overallRiskScore}/100 — above the threshold where insurance availability and property values are materially affected.`);
  if (profile.insuranceCrisis) insights.push(`${p.state} is experiencing an insurance market crisis — budget for 2–3× current premiums and verify coverage availability before closing.`);
  if (profile.seaLevelRise === "High") insights.push("Coastal location faces meaningful sea level rise exposure — factor in long-term resale risk and flood insurance trajectory.");
  if (profile.wildfireBase >= 50) insights.push(`High wildfire exposure in ${p.state} — home hardening upgrades (Class A roof, ember vents, defensible space) are essential, not optional.`);
  if (report.totalInsuranceEst! > p.price * 0.012) insights.push(`Total insurance cost (~${Math.round((report.totalInsuranceEst! / p.price) * 100 * 10) / 10}% of value/yr) is elevated — factor into cash flow and underwriting.`);
  insights.push("First Street Foundation's Risk Factor scores provide free, property-level climate risk data — run a report before finalizing any purchase.");
  return insights.slice(0, 4);
}

function buildRedFlags(p: Property, profile: StateProfile, report: Partial<ClimateReport>): string[] {
  const flags: string[] = [];
  if (profile.insuranceCrisis) flags.push(`${p.state} insurance market crisis — policies are being non-renewed. Verify insurability before making an offer.`);
  if (report.floodDetail!.femaZone === "AE") flags.push("FEMA Special Flood Hazard Area (Zone AE) — federal flood insurance required if federally backed mortgage. Budget $1,800–4,200/yr.");
  if (report.overallRiskScore! >= 65) flags.push(`High composite risk score (${report.overallRiskScore}/100) — multiple hazards converging could compress resale value over 10–20 year horizon.`);
  if (profile.seaLevelRise === "High" && profile.hurricaneBase >= 60) flags.push("Dual coastal risk: high hurricane exposure AND significant sea level rise trajectory — long-term hold may carry compounding risk.");
  return flags;
}

// ── Main Export ────────────────────────────────────────────────────────────

export function generateClimateReport(p: Property): ClimateReport {
  const profile = STATE_PROFILES[p.state] ?? DEFAULT_PROFILE;

  const hazards = buildHazardScores(p, profile);
  const floodDetail = buildFloodDetail(p, profile);
  const wildfireDetail = buildWildfireDetail(p, profile);
  const insuranceImpacts = buildInsuranceImpacts(p, profile);
  const totalInsuranceEst = insuranceImpacts.reduce((s, i) => s + i.currentAnnualEst, 0);
  const resilienceUpgrades = buildResilienceUpgrades(p, profile);
  const climateProjections = buildProjections(p, profile);
  const propertyValueImpacts = buildValueImpacts(p, profile);

  const overallRiskScore = Math.min(100, Math.round(
    hazards.reduce((s, h) => s + h.score, 0) / hazards.length * 0.7 +
    (totalInsuranceEst / p.price) * 5000 * 0.2 +
    (floodDetail.requiredInsurance ? 15 : 0) * 0.1
  ));
  const overallRiskLevel = scoreToLevel(overallRiskScore);

  const partial: Partial<ClimateReport> = {
    property: p, overallRiskScore, overallRiskLevel,
    primaryHazards: hazards, floodDetail, wildfireDetail,
    insuranceImpacts, totalInsuranceEst, resilienceUpgrades,
    climateProjections, propertyValueImpacts,
  };

  return {
    ...partial as ClimateReport,
    aiInsights: buildInsights(p, profile, partial),
    redFlags: buildRedFlags(p, profile, partial),
  };
}
