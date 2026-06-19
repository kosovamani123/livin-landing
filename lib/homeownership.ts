import type { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type MaintenanceSeason = "Spring" | "Summer" | "Fall" | "Winter" | "Year-Round" | "Late Winter";
export type MaintenanceCategory = "HVAC" | "Plumbing" | "Electrical" | "Exterior" | "Interior" | "Landscaping" | "Safety" | "Appliances";
export type ContractorTrade = "HVAC" | "Plumber" | "Electrician" | "Roofer" | "General Contractor" | "Landscaper" | "Painter" | "Pest Control";

export interface MaintenanceTask {
  id: string;
  category: MaintenanceCategory;
  title: string;
  description: string;
  season: MaintenanceSeason;
  frequency: "Monthly" | "Quarterly" | "Biannual" | "Annual" | "Every 3-5 Years" | "Every 10+ Years";
  estimatedCost: number;
  diyFriendly: boolean;
  urgencyIfSkipped: "Low" | "Medium" | "High" | "Critical";
  estimatedMinutes: number;
  tip: string;
  ageTriggered?: boolean; // only relevant for older homes
}

export interface MaintenanceMonth {
  month: string;
  tasks: MaintenanceTask[];
  estimatedCost: number;
}

export interface EquitySnapshot {
  purchasePrice: number;
  currentEstimatedValue: number;
  loanBalance: number;
  equity: number;
  equityPct: number;
  appreciation: number;
  appreciationPct: number;
  monthlyPrincipal: number;
  annualAppreciation: number;
  projections: { year: number; value: number; equity: number; loanBalance: number }[];
  ltvRatio: number;
  pmiRemovalMonth: number | null; // months until LTV hits 80%
}

export interface HomeValueEstimate {
  livInEstimate: number;
  confidenceRange: { low: number; high: number };
  lastUpdated: string;
  adjustments: { label: string; amount: number; reason: string }[];
  comparablesSummary: { avgSoldPrice: number; medianSoldPrice: number; compsUsed: number };
  marketTrend: "Rising" | "Flat" | "Declining";
  appreciationRate: number; // annual %
  vsZestimate: number; // delta
  vsRedfin: number;
  insights: string[];
}

export interface Contractor {
  id: string;
  trade: ContractorTrade;
  name: string;
  rating: number;
  reviewCount: number;
  yearsInBusiness: number;
  licensed: boolean;
  insured: boolean;
  backgroundChecked: boolean;
  avgResponseHours: number;
  priceRange: "$" | "$$" | "$$$";
  specialties: string[];
  lastJobInArea: string;
  vetted: boolean; // LivIn verified
}

export interface HomeStats {
  equityBuiltThisYear: number;
  maintenanceSavedVsAvg: number;
  valueGainSincePurchase: number;
  upcomingTasksThisMonth: number;
  totalMaintenanceBudget: number;
  contractorsOnRoster: number;
}

export interface HomeOwnershipReport {
  property: Property;
  equity: EquitySnapshot;
  homeValue: HomeValueEstimate;
  maintenanceCalendar: MaintenanceMonth[];
  allTasks: MaintenanceTask[];
  contractors: Contractor[];
  stats: HomeStats;
}

// ── Maintenance Task Library ───────────────────────────────────────────────

function buildMaintenanceTasks(p: Property): MaintenanceTask[] {
  const age = 2025 - p.yearBuilt;

  const tasks: MaintenanceTask[] = [
    // HVAC
    { id: "m01", category: "HVAC", title: "Replace air filters", description: "Replace 1-inch filters monthly, 4-inch media filters quarterly. Dirty filters raise energy bills 5–15%.", season: "Year-Round", frequency: "Monthly", estimatedCost: 20, diyFriendly: true, urgencyIfSkipped: "Medium", estimatedMinutes: 10, tip: "Buy a 6-pack and set a phone reminder for the 1st of each month." },
    { id: "m02", category: "HVAC", title: "Spring HVAC tune-up", description: "Professional AC service: check refrigerant, clean coils, test capacitors, verify thermostat calibration.", season: "Spring", frequency: "Annual", estimatedCost: 120, diyFriendly: false, urgencyIfSkipped: "High", estimatedMinutes: 90, tip: "Book in March before summer rush — prices rise 20–30% in May–June." },
    { id: "m03", category: "HVAC", title: "Fall furnace tune-up", description: "Professional furnace inspection: test heat exchanger, clean burners, check flue, test CO levels.", season: "Fall", frequency: "Annual", estimatedCost: 110, diyFriendly: false, urgencyIfSkipped: "High", estimatedMinutes: 90, tip: "A cracked heat exchanger leaks carbon monoxide — don't skip this." },
    { id: "m04", category: "HVAC", title: "Clean dryer vent", description: "Clear lint from dryer vent duct. Clogged dryer vents cause 2,900 house fires per year.", season: "Fall", frequency: "Annual", estimatedCost: 100, diyFriendly: true, urgencyIfSkipped: "Critical", estimatedMinutes: 60, tip: "If drying takes more than one cycle, the vent is likely clogged." },
    { id: "m05", category: "HVAC", title: "Clean bathroom exhaust fans", description: "Vacuum fan grilles and clean blades. Clogged fans can't remove moisture, leading to mold.", season: "Spring", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "Medium", estimatedMinutes: 20, tip: "A fan that runs but doesn't pull a tissue against the grill needs replacement." },

    // Plumbing
    { id: "m06", category: "Plumbing", title: "Flush water heater", description: "Drain sediment from water heater. Sediment reduces efficiency and shortens lifespan by 2–5 years.", season: "Fall", frequency: "Annual", estimatedCost: age > 5 ? 80 : 0, diyFriendly: true, urgencyIfSkipped: "Medium", estimatedMinutes: 45, tip: "Rumbling or popping sounds from your water heater = sediment buildup." },
    { id: "m07", category: "Plumbing", title: "Check for slow drains / clogs", description: "Inspect all drains for slow flow. Use enzymatic cleaner monthly to prevent buildup.", season: "Year-Round", frequency: "Quarterly", estimatedCost: 15, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 30, tip: "Baking soda + vinegar + boiling water beats chemical drain cleaners for monthly maintenance." },
    { id: "m08", category: "Plumbing", title: "Inspect under-sink plumbing", description: "Check supply lines, drain connections, and cabinet floors for moisture or soft spots.", season: "Spring", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 20, tip: "A $3 moisture alarm under each sink can catch leaks before they cause thousands in damage." },
    { id: "m09", category: "Plumbing", title: "Test water shutoff valves", description: "Turn main shutoff and fixture shutoffs to ensure they operate in an emergency.", season: "Fall", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 15, tip: "Valves that haven't moved in years can seize — exercise them annually." },
    ...(p.neighborhood.floodRisk !== "Low" ? [{
      id: "m10", category: "Plumbing" as MaintenanceCategory, title: "Test sump pump", description: "Pour water in sump pit to confirm pump activates and discharges away from foundation.", season: "Spring" as MaintenanceSeason, frequency: "Biannual" as MaintenanceTask["frequency"], estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "Critical" as MaintenanceTask["urgencyIfSkipped"], estimatedMinutes: 15, tip: "Battery backup sump pump is worth every penny during power outages." },
    ] : []),

    // Electrical
    { id: "m11", category: "Electrical", title: "Test smoke & CO detectors", description: "Press test button on every detector. Replace batteries annually (or use 10-year lithium models).", season: "Fall", frequency: "Biannual", estimatedCost: 15, diyFriendly: true, urgencyIfSkipped: "Critical", estimatedMinutes: 20, tip: "Smoke detectors expire after 10 years. Check manufacture date on back." },
    { id: "m12", category: "Electrical", title: "Test GFCI outlets", description: "Press test/reset buttons on all GFCI outlets in bathrooms, kitchen, garage, and exterior.", season: "Spring", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 15, tip: "One GFCI outlet often protects multiple downstream outlets — find the master." },
    { id: "m13", category: "Electrical", title: "Check outdoor lighting", description: "Replace burned-out bulbs, clean fixtures, test motion sensors, and check timer settings.", season: "Fall", frequency: "Annual", estimatedCost: 25, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 30, tip: "LED bulbs last 15–25 years — consider switching to stop climbing ladders." },

    // Exterior
    { id: "m14", category: "Exterior", title: "Clean gutters & downspouts", description: "Remove leaves and debris. Ensure downspouts discharge 4+ feet from foundation.", season: "Fall", frequency: "Biannual", estimatedCost: 150, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 120, tip: "Also clean in spring if you have trees nearby. Gutter guards reduce but don't eliminate cleanings." },
    { id: "m15", category: "Exterior", title: "Inspect roof", description: "Walk the perimeter and use binoculars to spot missing shingles, lifted flashing, or granule loss.", season: "Spring", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 30, tip: "Never walk on a steep roof without proper fall protection. Use binoculars from the ground." },
    { id: "m16", category: "Exterior", title: "Caulk windows, doors & penetrations", description: "Inspect and re-caulk where exterior meets trim, windows, doors, and pipe penetrations.", season: "Fall", frequency: "Annual", estimatedCost: 40, diyFriendly: true, urgencyIfSkipped: "Medium", estimatedMinutes: 90, tip: "Use paintable exterior silicone — interior caulk fails outdoors within months." },
    { id: "m17", category: "Exterior", title: "Check foundation & drainage grading", description: "Ensure soil grades away from foundation (6 inches drop per 10 feet). Look for cracks.", season: "Spring", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 30, tip: "Most foundation water problems are grading problems. Mulch against foundation causes rot." },
    { id: "m18", category: "Exterior", title: "Power wash driveway & walkways", description: "Clean concrete, pavers, and decking to prevent algae buildup and surface deterioration.", season: "Spring", frequency: "Annual", estimatedCost: 150, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 180, tip: "Seal concrete and pavers every 2–3 years after washing to extend life." },
    ...(age > 8 ? [{
      id: "m19", category: "Exterior" as MaintenanceCategory, title: "Inspect & repaint/stain wood exterior", description: "Check painted or stained exterior wood for peeling, cracking, or bare spots. Re-coat as needed.", season: "Summer" as MaintenanceSeason, frequency: "Every 3-5 Years" as MaintenanceTask["frequency"], estimatedCost: 2500, diyFriendly: false, urgencyIfSkipped: "High" as MaintenanceTask["urgencyIfSkipped"], estimatedMinutes: 0, tip: "Exterior paint failure leads to rot in 1–3 seasons. Repaint before bare wood is exposed.", ageTriggered: true },
    ] : []),

    // Interior
    { id: "m20", category: "Interior", title: "Deep clean kitchen appliances", description: "Clean oven, range hood filter, refrigerator coils, dishwasher filter, and garbage disposal.", season: "Spring", frequency: "Biannual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 120, tip: "Dirty refrigerator coils increase energy use up to 25%. They're under or behind the fridge." },
    { id: "m21", category: "Interior", title: "Check attic for moisture & pests", description: "Inspect attic insulation level, ventilation, and signs of pests or moisture intrusion.", season: "Fall", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 30, tip: "Proper attic ventilation prevents ice dams in cold climates and moisture year-round." },
    { id: "m22", category: "Interior", title: "Touch up interior paint", description: "Patch nail holes, scuffs, and touch up paint in high-traffic areas to maintain home condition.", season: "Year-Round", frequency: "Annual", estimatedCost: 80, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 180, tip: "Keep a labeled quart of each room's paint color in the basement for quick touch-ups." },

    // Landscaping
    { id: "m23", category: "Landscaping", title: "Activate & winterize irrigation", description: "Start-up in spring (check heads, adjust zones). Winterize in fall before first freeze.", season: "Spring", frequency: "Biannual", estimatedCost: 200, diyFriendly: false, urgencyIfSkipped: "Medium", estimatedMinutes: 0, tip: "A broken irrigation head can waste 50+ gallons per minute — check monthly." },
    { id: "m24", category: "Landscaping", title: "Fertilize lawn (spring application)", description: "Apply slow-release fertilizer based on soil test results. Over-fertilizing burns grass.", season: "Spring", frequency: "Biannual", estimatedCost: 60, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 60, tip: "Get a soil test from your county extension office for $15 — it tells you exactly what your lawn needs." },
    { id: "m25", category: "Landscaping", title: "Trim trees away from structure", description: "Keep branches 6+ feet from roof and 2+ feet from siding. Remove dead limbs over structure.", season: "Late Winter", frequency: "Annual", estimatedCost: 400, diyFriendly: false, urgencyIfSkipped: "High", estimatedMinutes: 0, tip: "Tree limbs on roofs accelerate shingle degradation and provide rodent access." },

    // Safety
    { id: "m26", category: "Safety", title: "Review home insurance policy", description: "Confirm coverage limits keep pace with rebuilding costs, which increase with inflation.", season: "Year-Round", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 30, tip: "Rebuilding cost is not market value. Get a replacement cost estimator from your insurer." },
    { id: "m27", category: "Safety", title: "Check fire extinguisher", description: "Verify pressure gauge is in green, no corrosion on nozzle, and pin/tamper seal intact.", season: "Spring", frequency: "Annual", estimatedCost: 25, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 5, tip: "Keep one in kitchen, garage, and any workshop. Dry chemical extinguishers expire in 6–12 years." },
    { id: "m28", category: "Safety", title: "Inspect garage door safety features", description: "Test auto-reverse sensor and force settings. Garage doors cause 30,000+ injuries per year.", season: "Spring", frequency: "Annual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "High", estimatedMinutes: 15, tip: "Place a 2x4 flat on the ground — door must reverse when it contacts it." },

    // Appliances
    { id: "m29", category: "Appliances", title: "Clean refrigerator coils", description: "Vacuum condenser coils (beneath or behind fridge). Dirty coils reduce efficiency and lifespan.", season: "Fall", frequency: "Biannual", estimatedCost: 0, diyFriendly: true, urgencyIfSkipped: "Medium", estimatedMinutes: 20, tip: "Unplug fridge first. Coils are behind the kick plate or on the back depending on model." },
    { id: "m30", category: "Appliances", title: "Clean dishwasher filter & spray arms", description: "Remove and rinse filter. Check spray arm holes for blockages. Run empty with dishwasher cleaner.", season: "Spring", frequency: "Quarterly", estimatedCost: 5, diyFriendly: true, urgencyIfSkipped: "Low", estimatedMinutes: 20, tip: "A dirty dishwasher filter is the #1 cause of poor cleaning performance." },
  ];

  return tasks;
}

// ── Seasonal Calendar ─────────────────────────────────────────────────────

const SEASON_MONTHS: Record<MaintenanceSeason, number[]> = {
  Spring: [3, 4, 5],
  Summer: [6, 7, 8],
  Fall: [9, 10, 11],
  Winter: [12, 1, 2],
  "Year-Round": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  "Late Winter": [2],
};

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function buildCalendar(tasks: MaintenanceTask[]): MaintenanceMonth[] {
  const primaryAssignment: Record<string, number> = {
    "Year-Round": 1, Spring: 4, Summer: 7, Fall: 10, Winter: 1, "Late Winter": 2,
  };

  return MONTH_NAMES.map((month, idx) => {
    const monthNum = idx + 1;
    const monthTasks = tasks.filter(t => {
      const season = t.season as string;
      if (season === "Year-Round") {
        // Monthly tasks appear every month; quarterly appear in months 1,4,7,10
        if (t.frequency === "Monthly") return true;
        if (t.frequency === "Quarterly") return [1, 4, 7, 10].includes(monthNum);
        return false;
      }
      if (season === "Late Winter") return monthNum === 2;
      const assigned = primaryAssignment[t.season] || 4;
      return monthNum === assigned;
    });
    return {
      month,
      tasks: monthTasks,
      estimatedCost: monthTasks.reduce((s, t) => s + t.estimatedCost, 0),
    };
  });
}

// ── Equity Engine ─────────────────────────────────────────────────────────

function buildEquity(p: Property): EquitySnapshot {
  const purchasePrice = p.price;
  const downPct = 0.20;
  const rate = 0.06875;
  const loanAmount = purchasePrice * (1 - downPct);
  const monthlyRate = rate / 12;
  const n = 360;
  const payment = loanAmount * (monthlyRate / (1 - Math.pow(1 + monthlyRate, -n)));

  // Simulated: 18 months of payments made
  const monthsPaid = 18;
  let balance = loanAmount;
  let totalPrincipal = 0;
  for (let i = 0; i < monthsPaid; i++) {
    const interest = balance * monthlyRate;
    const principal = payment - interest;
    balance -= principal;
    totalPrincipal += principal;
  }

  const annualAppreciation = p.neighborhood.opportunityScore >= 75 ? 0.062 : 0.045;
  const currentValue = Math.round(purchasePrice * Math.pow(1 + annualAppreciation, monthsPaid / 12));
  const equity = currentValue - balance;
  const ltvRatio = balance / currentValue;

  // When does LTV hit 80%?
  let pmiRemovalMonth: number | null = null;
  if (downPct < 0.20) {
    let sim = balance;
    for (let m = monthsPaid; m <= n; m++) {
      const i = sim * monthlyRate;
      sim -= (payment - i);
      const simValue = purchasePrice * Math.pow(1 + annualAppreciation, m / 12);
      if (sim / simValue <= 0.80) { pmiRemovalMonth = m - monthsPaid; break; }
    }
  }

  const projections = [1, 3, 5, 10].map(yr => {
    let projBalance = balance;
    const projMonths = yr * 12;
    for (let i = 0; i < projMonths; i++) {
      const int = projBalance * monthlyRate;
      projBalance -= (payment - int);
    }
    const projValue = Math.round(currentValue * Math.pow(1 + annualAppreciation, yr));
    return { year: new Date().getFullYear() + yr, value: projValue, equity: Math.round(projValue - Math.max(0, projBalance)), loanBalance: Math.round(Math.max(0, projBalance)) };
  });

  return {
    purchasePrice,
    currentEstimatedValue: currentValue,
    loanBalance: Math.round(balance),
    equity: Math.round(equity),
    equityPct: Math.round((equity / currentValue) * 100),
    appreciation: currentValue - purchasePrice,
    appreciationPct: Math.round(((currentValue - purchasePrice) / purchasePrice) * 1000) / 10,
    monthlyPrincipal: Math.round(payment - balance * monthlyRate),
    annualAppreciation: Math.round(annualAppreciation * 1000) / 10,
    projections,
    ltvRatio: Math.round(ltvRatio * 1000) / 10,
    pmiRemovalMonth,
  };
}

// ── Home Value Estimator ──────────────────────────────────────────────────

function buildHomeValue(p: Property, equity: EquitySnapshot): HomeValueEstimate {
  const base = equity.currentEstimatedValue;
  const adjustments = [
    { label: "School district quality", amount: p.neighborhood.schoolRating >= 8 ? 12000 : p.neighborhood.schoolRating >= 6 ? 4000 : -5000, reason: `School rating: ${p.neighborhood.schoolRating}/10` },
    { label: "Walk score premium", amount: p.neighborhood.walkScore >= 70 ? 8000 : 0, reason: `Walk score: ${p.neighborhood.walkScore}` },
    { label: "Crime risk discount", amount: p.neighborhood.crimeScore <= 40 ? -6000 : 0, reason: `Crime index: ${p.neighborhood.crimeScore}` },
    { label: "Flood zone discount", amount: p.neighborhood.floodRisk === "High" ? -18000 : p.neighborhood.floodRisk === "Moderate" ? -7000 : 0, reason: `Flood risk: ${p.neighborhood.floodRisk}` },
    { label: "HOA amenity value", amount: (p.neighborhood.hoaFee ?? 0) >= 200 ? 5000 : 0, reason: "Community amenities add buyer value" },
    { label: "Cap rate premium (investor demand)", amount: (p.capRate ?? 0) >= 6 ? 9000 : 0, reason: `Cap rate: ${p.capRate ?? 0}%` },
  ].filter(a => a.amount !== 0);

  const totalAdj = adjustments.reduce((s, a) => s + a.amount, 0);
  const livInEstimate = Math.round(base + totalAdj);
  const delta = Math.round(livInEstimate * 0.035);

  const appreciationRate = equity.annualAppreciation;
  const trend: HomeValueEstimate["marketTrend"] = appreciationRate >= 5 ? "Rising" : appreciationRate >= 2 ? "Flat" : "Declining";

  return {
    livInEstimate,
    confidenceRange: { low: livInEstimate - delta, high: livInEstimate + delta },
    lastUpdated: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    adjustments,
    comparablesSummary: { avgSoldPrice: Math.round(p.price * 0.98), medianSoldPrice: Math.round(p.price * 0.97), compsUsed: 5 },
    marketTrend: trend,
    appreciationRate,
    vsZestimate: Math.round((Math.random() * 0.06 - 0.03) * livInEstimate),
    vsRedfin: Math.round((Math.random() * 0.04 - 0.02) * livInEstimate),
    insights: [
      `Your home has appreciated ${equity.appreciationPct}% since purchase — ${appreciationRate >= 5 ? "above" : "in line with"} the ${p.city} metro average.`,
      adjustments.some(a => a.label.includes("School")) ? `School district quality adds significant premium — ${p.neighborhood.schoolRating}/10 rating drives buyer demand.` : `Improving school district scores would meaningfully lift value.`,
      `At current appreciation rate of ${appreciationRate}%/yr, your home reaches ${fmtM(livInEstimate * 1.3)} in ~6 years.`,
    ],
  };
}

function fmtM(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${Math.round(n / 1000)}K`; }

// ── Contractors ───────────────────────────────────────────────────────────

function buildContractors(p: Property): Contractor[] {
  return [
    { id: "c1", trade: "HVAC", name: `${p.city} Comfort Systems`, rating: 4.8, reviewCount: 412, yearsInBusiness: 18, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 4, priceRange: "$$", specialties: ["Mini-splits", "Zoning systems", "Smart thermostats"], lastJobInArea: "3 days ago", vetted: true },
    { id: "c2", trade: "Plumber", name: "Priority Plumbing Co.", rating: 4.9, reviewCount: 731, yearsInBusiness: 22, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 2, priceRange: "$$", specialties: ["Water heater replacement", "Leak detection", "Repiping"], lastJobInArea: "1 week ago", vetted: true },
    { id: "c3", trade: "Electrician", name: "Voltz Electric", rating: 4.7, reviewCount: 285, yearsInBusiness: 14, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 6, priceRange: "$$", specialties: ["Panel upgrades", "EV charger install", "GFCI/AFCI"], lastJobInArea: "5 days ago", vetted: true },
    { id: "c4", trade: "Roofer", name: "Summit Roofing & Gutters", rating: 4.6, reviewCount: 193, yearsInBusiness: 11, licensed: true, insured: true, backgroundChecked: false, avgResponseHours: 24, priceRange: "$$$", specialties: ["Insurance claims", "Metal roofing", "Gutter replacement"], lastJobInArea: "2 weeks ago", vetted: false },
    { id: "c5", trade: "General Contractor", name: "Keystone Home Services", rating: 4.5, reviewCount: 847, yearsInBusiness: 25, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 8, priceRange: "$$$", specialties: ["Kitchen remodel", "Bathroom renovation", "Additions"], lastJobInArea: "4 days ago", vetted: true },
    { id: "c6", trade: "Landscaper", name: "Green Thumb Pro", rating: 4.7, reviewCount: 562, yearsInBusiness: 9, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 12, priceRange: "$$", specialties: ["Irrigation", "Sod installation", "Tree work"], lastJobInArea: "2 days ago", vetted: true },
    { id: "c7", trade: "Painter", name: "True Color Painting", rating: 4.8, reviewCount: 334, yearsInBusiness: 16, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 24, priceRange: "$$", specialties: ["Exterior painting", "Cabinet refinishing", "Color consulting"], lastJobInArea: "1 week ago", vetted: true },
    { id: "c8", trade: "Pest Control", name: "Shield Pest Defense", rating: 4.9, reviewCount: 1204, yearsInBusiness: 31, licensed: true, insured: true, backgroundChecked: true, avgResponseHours: 4, priceRange: "$", specialties: ["Termite treatment", "Rodent exclusion", "Quarterly plans"], lastJobInArea: "Yesterday", vetted: true },
  ];
}

// ── Main Report ───────────────────────────────────────────────────────────

export function generateHomeOwnershipReport(p: Property): HomeOwnershipReport {
  const allTasks = buildMaintenanceTasks(p);
  const equity = buildEquity(p);
  const homeValue = buildHomeValue(p, equity);
  const maintenanceCalendar = buildCalendar(allTasks);
  const contractors = buildContractors(p);

  const currentMonth = new Date().getMonth(); // 0-indexed
  const upcomingThisMonth = maintenanceCalendar[currentMonth].tasks.length;
  const annualMaintenanceBudget = allTasks.reduce((s, t) => {
    const freq = t.frequency === "Monthly" ? 12 : t.frequency === "Quarterly" ? 4 : t.frequency === "Biannual" ? 2 : t.frequency === "Annual" ? 1 : t.frequency === "Every 3-5 Years" ? 0.25 : 0.1;
    return s + t.estimatedCost * freq;
  }, 0);

  const stats: HomeStats = {
    equityBuiltThisYear: equity.monthlyPrincipal * 12 + Math.round(equity.appreciation / 1.5),
    maintenanceSavedVsAvg: Math.round(annualMaintenanceBudget * 0.2),
    valueGainSincePurchase: equity.appreciation,
    upcomingTasksThisMonth: upcomingThisMonth,
    totalMaintenanceBudget: Math.round(annualMaintenanceBudget),
    contractorsOnRoster: contractors.filter(c => c.vetted).length,
  };

  return { property: p, equity, homeValue, maintenanceCalendar, allTasks, contractors, stats };
}
