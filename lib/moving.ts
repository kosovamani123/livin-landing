import type { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type TaskCategory =
  | "Utilities & Services"
  | "Government & Legal"
  | "Financial"
  | "Home Setup"
  | "School & Family"
  | "Health & Medical"
  | "Moving Day"
  | "Neighbors & Community";

export type TaskPriority = "Critical" | "High" | "Medium" | "Low";
export type TaskTiming = "Before Move" | "Move Day" | "Week 1" | "Week 2–4" | "Month 2–3";

export interface MoveTask {
  id: string;
  category: TaskCategory;
  title: string;
  description: string;
  priority: TaskPriority;
  timing: TaskTiming;
  estimatedMinutes: number;
  canAutomate: boolean;
  actionLabel?: string;
  actionUrl?: string;
  tips?: string;
  stateSpecific?: boolean;
}

export interface ServiceProvider {
  category: string;
  name: string;
  type: string;
  rating: number;
  reviewCount: number;
  priceRange: "$" | "$$" | "$$$";
  note: string;
  availableNow: boolean;
}

export interface UtilitySetup {
  type: string;
  provider: string;
  avgMonthlyCost: number;
  setupFee: number;
  leadDays: number; // days ahead to schedule
  required: boolean;
  tip: string;
  icon: string;
}

export interface MoveTimeline {
  property: Property;
  closeDate: string;
  moveDate: string;
  tasks: MoveTask[];
  utilities: UtilitySetup[];
  providers: ServiceProvider[];
  totalTasks: number;
  estimatedSetupHours: number;
  stateSpecificNotes: string[];
  costSummary: { label: string; low: number; high: number }[];
}

// ── Task Library (40+ tasks) ───────────────────────────────────────────────

const ALL_TASKS: MoveTask[] = [
  // ── BEFORE MOVE ──
  {
    id: "t01", category: "Utilities & Services", title: "Schedule electricity transfer / setup",
    description: "Contact current provider to transfer or set up new electric service at your address.",
    priority: "Critical", timing: "Before Move", estimatedMinutes: 20, canAutomate: true,
    actionLabel: "Find Electric Providers", tips: "Schedule 2 weeks out — some utilities need inspection before activation.",
  },
  {
    id: "t02", category: "Utilities & Services", title: "Set up gas service",
    description: "Transfer or establish natural gas account. Requires technician visit to light pilot lights.",
    priority: "Critical", timing: "Before Move", estimatedMinutes: 15, canAutomate: true,
    actionLabel: "Contact Gas Provider", tips: "Schedule gas tech visit first — can't light appliances without it.",
  },
  {
    id: "t03", category: "Utilities & Services", title: "Set up water & sewer",
    description: "Transfer or establish municipal water and sewer service in your name.",
    priority: "Critical", timing: "Before Move", estimatedMinutes: 15, canAutomate: false,
    tips: "Some municipalities require in-person account setup with ID.",
  },
  {
    id: "t04", category: "Utilities & Services", title: "Set up internet & cable",
    description: "Order internet service — allow 1–2 weeks for installation appointment.",
    priority: "High", timing: "Before Move", estimatedMinutes: 30, canAutomate: true,
    actionLabel: "Compare ISPs", tips: "Check if fiber is available — it may not be offered door-to-door.",
  },
  {
    id: "t05", category: "Utilities & Services", title: "Set up trash & recycling service",
    description: "Register with municipal or private waste service. Get bin delivery scheduled.",
    priority: "High", timing: "Before Move", estimatedMinutes: 10, canAutomate: false,
    tips: "Ask about bulk pickup schedule and e-waste disposal options.",
  },
  {
    id: "t06", category: "Moving Day", title: "Hire movers or rent truck",
    description: "Book professional movers or truck rental — weekends book 3–4 weeks out in summer.",
    priority: "Critical", timing: "Before Move", estimatedMinutes: 60, canAutomate: false,
    actionLabel: "Get Moving Quotes", tips: "Get 3 in-home estimates. Verify USDOT number for interstate moves.",
  },
  {
    id: "t07", category: "Moving Day", title: "Pack and label boxes by room",
    description: "Color-code boxes by destination room. Pack essentials box last (first opened).",
    priority: "High", timing: "Before Move", estimatedMinutes: 480, canAutomate: false,
    tips: "Pack an overnight bag with medications, chargers, toiletries, and a change of clothes.",
  },
  {
    id: "t08", category: "Financial", title: "Notify bank of new address",
    description: "Update address with all banks, credit unions, and investment accounts.",
    priority: "High", timing: "Before Move", estimatedMinutes: 20, canAutomate: false,
    tips: "Update before closing to avoid statements going to old address.",
  },
  {
    id: "t09", category: "Financial", title: "Set up homeowner's insurance",
    description: "Bind homeowner's insurance policy — lender requires proof before closing.",
    priority: "Critical", timing: "Before Move", estimatedMinutes: 45, canAutomate: false,
    tips: "Bundle with auto for 10–15% discount. Review replacement cost vs market value.",
  },
  {
    id: "t10", category: "Government & Legal", title: "Submit USPS change of address",
    description: "File official mail forwarding at USPS.com. Takes effect in 3–5 business days.",
    priority: "Critical", timing: "Before Move", estimatedMinutes: 10, canAutomate: true,
    actionLabel: "Go to USPS.com", actionUrl: "https://moversguide.usps.com", tips: "Forward mail for 12 months minimum. Premium forwarding available for 1 year.",
  },

  // ── MOVE DAY ──
  {
    id: "t11", category: "Moving Day", title: "Do final walkthrough of old home",
    description: "Check all closets, cabinets, attic, garage. Photograph any damage and note meter readings.",
    priority: "Critical", timing: "Move Day", estimatedMinutes: 30, canAutomate: false,
    tips: "Take timestamped photos of every room for security deposit disputes.",
  },
  {
    id: "t12", category: "Moving Day", title: "Photograph new home before unloading",
    description: "Document condition of every room before furniture arrives — protect your deposit or future resale.",
    priority: "High", timing: "Move Day", estimatedMinutes: 20, canAutomate: false,
  },
  {
    id: "t13", category: "Home Setup", title: "Change all door locks / re-key",
    description: "Previous owners, contractors, and realtors may have copies of your keys.",
    priority: "Critical", timing: "Move Day", estimatedMinutes: 60, canAutomate: false,
    actionLabel: "Find Locksmiths", tips: "Re-keying ($15–25/lock) is cheaper than replacing locks. Also change garage codes.",
  },
  {
    id: "t14", category: "Home Setup", title: "Locate main water shutoff, circuit breaker, and gas shutoff",
    description: "Know how to cut utilities in an emergency. Label the circuit breaker panel.",
    priority: "Critical", timing: "Move Day", estimatedMinutes: 30, canAutomate: false,
    tips: "Test GFCI outlets and smoke detectors. Note serial numbers for appliances.",
  },
  {
    id: "t15", category: "Home Setup", title: "Install smoke & CO detectors",
    description: "Verify detectors on every level and outside each sleeping area. Replace batteries.",
    priority: "Critical", timing: "Move Day", estimatedMinutes: 45, canAutomate: false,
    tips: "CO detectors required by law in most states. Check local requirements.",
  },

  // ── WEEK 1 ──
  {
    id: "t16", category: "Government & Legal", title: "Update driver's license address",
    description: "Most states require address update within 30 days of moving. Do it online if available.",
    priority: "High", timing: "Week 1", estimatedMinutes: 20, canAutomate: false,
    stateSpecific: true, tips: "Some states issue a new physical license; others just update records.",
  },
  {
    id: "t17", category: "Government & Legal", title: "Update vehicle registration",
    description: "Update registration address with the DMV. If moving states, re-register your vehicle.",
    priority: "High", timing: "Week 1", estimatedMinutes: 30, canAutomate: false,
    stateSpecific: true, tips: "Interstate moves may require new inspection, emissions test, and title transfer.",
  },
  {
    id: "t18", category: "Government & Legal", title: "Update voter registration",
    description: "Register at new address — deadlines vary by state (often 15–30 days before elections).",
    priority: "Medium", timing: "Week 1", estimatedMinutes: 10, canAutomate: true,
    actionLabel: "Register to Vote", actionUrl: "https://vote.gov",
  },
  {
    id: "t19", category: "Government & Legal", title: "Update homestead exemption",
    description: "File for homestead exemption to reduce property tax — most counties require annual filing.",
    priority: "High", timing: "Week 1", estimatedMinutes: 30, canAutomate: false,
    stateSpecific: true, tips: "Exemptions can reduce taxable value by $25,000–$50,000+. Deadline varies by county.",
  },
  {
    id: "t20", category: "School & Family", title: "Enroll children in school",
    description: "Contact the school district to determine school assignment and enrollment requirements.",
    priority: "Critical", timing: "Week 1", estimatedMinutes: 90, canAutomate: false,
    tips: "Gather: proof of address, immunization records, birth certificate, previous school records.",
  },
  {
    id: "t21", category: "Health & Medical", title: "Transfer medical records",
    description: "Request records from doctors, dentists, specialists, and pharmacy to transfer to new providers.",
    priority: "High", timing: "Week 1", estimatedMinutes: 45, canAutomate: false,
    tips: "Ask for physical copies and secure electronic transfer. Prescription history is especially important.",
  },
  {
    id: "t22", category: "Financial", title: "Update address with employer / payroll",
    description: "Update W-4 address for correct state withholding — critical if moving to a new state.",
    priority: "High", timing: "Week 1", estimatedMinutes: 15, canAutomate: false,
    stateSpecific: true,
  },
  {
    id: "t23", category: "Home Setup", title: "Deep clean before unpacking",
    description: "Clean inside cabinets, appliances, vents, and bathrooms before putting away belongings.",
    priority: "Medium", timing: "Week 1", estimatedMinutes: 240, canAutomate: false,
    actionLabel: "Book House Cleaners", tips: "Professional move-in cleaning ($150–350) is worth it before unpacking.",
  },
  {
    id: "t24", category: "Home Setup", title: "Set up security system",
    description: "Install or activate home security system. Program codes and add emergency contacts.",
    priority: "High", timing: "Week 1", estimatedMinutes: 90, canAutomate: false,
    actionLabel: "Compare Security Systems",
  },
  {
    id: "t25", category: "Utilities & Services", title: "Transfer or cancel existing subscriptions",
    description: "Update address for Amazon, streaming services, meal kits, magazines, and any deliveries.",
    priority: "Medium", timing: "Week 1", estimatedMinutes: 30, canAutomate: false,
    tips: "Check subscription management apps (Rocket Money, Truebill) to catch forgotten ones.",
  },
  {
    id: "t26", category: "Financial", title: "Update IRS address",
    description: "File IRS Form 8822 (Change of Address) — affects tax refunds and official IRS correspondence.",
    priority: "High", timing: "Week 1", estimatedMinutes: 15, canAutomate: true,
    actionLabel: "File Form 8822",
  },
  {
    id: "t27", category: "Neighbors & Community", title: "Introduce yourself to neighbors",
    description: "Meet the neighbors on both sides and across the street. Strong neighbor relations improve safety.",
    priority: "Low", timing: "Week 1", estimatedMinutes: 30, canAutomate: false,
    tips: "Neighbors who know you are far more likely to report suspicious activity.",
  },

  // ── WEEK 2–4 ──
  {
    id: "t28", category: "Home Setup", title: "Service HVAC and change air filters",
    description: "Schedule HVAC tune-up with previous service records. Replace all air filters.",
    priority: "High", timing: "Week 2–4", estimatedMinutes: 60, canAutomate: false,
    actionLabel: "Book HVAC Service", tips: "Ask for duct cleaning quote if home is older than 5 years.",
  },
  {
    id: "t29", category: "Home Setup", title: "Flush water heater",
    description: "Drain sediment from water heater to improve efficiency and extend lifespan.",
    priority: "Medium", timing: "Week 2–4", estimatedMinutes: 45, canAutomate: false,
    tips: "If water heater is >10 years old, have a plumber evaluate it.",
  },
  {
    id: "t30", category: "Home Setup", title: "Test and winterize irrigation system",
    description: "Activate sprinkler system and check for broken heads. Mark shutoff valve location.",
    priority: "Medium", timing: "Week 2–4", estimatedMinutes: 60, canAutomate: false,
  },
  {
    id: "t31", category: "Government & Legal", title: "Register pets with local municipality",
    description: "Many cities require annual pet registration / licensing. Verify local ordinances.",
    priority: "Medium", timing: "Week 2–4", estimatedMinutes: 20, canAutomate: false,
    stateSpecific: true,
  },
  {
    id: "t32", category: "Financial", title: "Update estate documents / will",
    description: "Update will, trust, beneficiary designations, and power of attorney with new address.",
    priority: "Medium", timing: "Week 2–4", estimatedMinutes: 60, canAutomate: false,
    tips: "If moving to a new state, have an attorney review — estate laws differ significantly.",
  },
  {
    id: "t33", category: "Health & Medical", title: "Find new primary care doctor",
    description: "Research in-network doctors, check patient reviews, and schedule a new patient visit.",
    priority: "Medium", timing: "Week 2–4", estimatedMinutes: 30, canAutomate: false,
    actionLabel: "Search Providers",
  },
  {
    id: "t34", category: "Neighbors & Community", title: "Find local emergency services",
    description: "Save the non-emergency police number, nearest urgent care, ER, and pharmacy.",
    priority: "High", timing: "Week 2–4", estimatedMinutes: 20, canAutomate: false,
    tips: "Program into your phone: non-emergency police, nearest ER, poison control (1-800-222-1222).",
  },
  {
    id: "t35", category: "Utilities & Services", title: "Set up outdoor lighting and motion sensors",
    description: "Install motion-activated lights at entry points and dark areas around the property.",
    priority: "Medium", timing: "Week 2–4", estimatedMinutes: 90, canAutomate: false,
    tips: "Smart lights with phone control let you automate schedules and detect visitors remotely.",
  },

  // ── MONTH 2–3 ──
  {
    id: "t36", category: "Financial", title: "File for homestead exemption",
    description: "Submit homestead exemption application with county appraisal district before deadline.",
    priority: "High", timing: "Month 2–3", estimatedMinutes: 30, canAutomate: false,
    stateSpecific: true, tips: "Texas: deadline April 30. Florida: March 1. California: Feb 15 (BOE-266).",
  },
  {
    id: "t37", category: "Home Setup", title: "Deep clean gutters and roof inspection",
    description: "Clear gutters and visually inspect roof for winter readiness.",
    priority: "Medium", timing: "Month 2–3", estimatedMinutes: 120, canAutomate: false,
  },
  {
    id: "t38", category: "Neighbors & Community", title: "Join neighborhood association / HOA",
    description: "Attend HOA meetings, access community portals, and understand CC&Rs and rules.",
    priority: "Medium", timing: "Month 2–3", estimatedMinutes: 60, canAutomate: false,
    tips: "Read the CC&Rs before any exterior changes. Violations can result in fines.",
  },
  {
    id: "t39", category: "Financial", title: "Set up property tax escrow review",
    description: "Review lender's escrow analysis — property tax changes after purchase can cause escrow shortfalls.",
    priority: "Medium", timing: "Month 2–3", estimatedMinutes: 30, canAutomate: false,
  },
  {
    id: "t40", category: "Home Setup", title: "Create a home maintenance calendar",
    description: "Schedule seasonal maintenance: HVAC filters, gutter cleaning, pest control, exterior painting.",
    priority: "Low", timing: "Month 2–3", estimatedMinutes: 45, canAutomate: true,
    actionLabel: "Set Up Home OS", tips: "LivIn's Home Ownership OS (Pillar 8) automates your maintenance schedule.",
  },
  {
    id: "t41", category: "Health & Medical", title: "Update health insurance if employer provides",
    description: "Moving may qualify as a Special Enrollment Period for Marketplace or employer insurance.",
    priority: "High", timing: "Month 2–3", estimatedMinutes: 45, canAutomate: false,
    stateSpecific: true,
  },
  {
    id: "t42", category: "School & Family", title: "Explore community programs for family",
    description: "Find parks & rec programs, youth sports, library cards, and community centers.",
    priority: "Low", timing: "Month 2–3", estimatedMinutes: 30, canAutomate: false,
    tips: "Library cards are free and often include access to digital resources, museum passes, and more.",
  },
];

// ── Utilities ──────────────────────────────────────────────────────────────

function generateUtilities(p: Property): UtilitySetup[] {
  const base: UtilitySetup[] = [
    { type: "Electric", provider: `${p.city} Electric Co-op`, avgMonthlyCost: Math.round(p.sqft * 0.095), setupFee: 0, leadDays: 14, required: true, tip: "Ask about budget billing to smooth seasonal spikes.", icon: "⚡" },
    { type: "Natural Gas", provider: `${p.state} Gas Services`, avgMonthlyCost: 85, setupFee: 25, leadDays: 7, required: true, tip: "Schedule a tech visit — pilot lights need to be lit in person.", icon: "🔥" },
    { type: "Water & Sewer", provider: `City of ${p.city}`, avgMonthlyCost: Math.round(p.sqft * 0.04), setupFee: 50, leadDays: 5, required: true, tip: "Request a leak adjustment waiver for the first billing period.", icon: "💧" },
    { type: "Internet (Fiber)", provider: "AT&T Fiber / Google Fiber", avgMonthlyCost: 70, setupFee: 0, leadDays: 14, required: false, tip: "Confirm fiber availability at your exact address before ordering.", icon: "📡" },
    { type: "Trash & Recycling", provider: `${p.city} Solid Waste`, avgMonthlyCost: 35, setupFee: 0, leadDays: 3, required: true, tip: "Ask about bulk pickup days and hazardous waste drop-off locations.", icon: "♻️" },
    { type: "Home Security", provider: "SimpliSafe / ADT / Ring", avgMonthlyCost: 25, setupFee: 100, leadDays: 7, required: false, tip: "DIY systems (Ring, SimpliSafe) skip long contracts. Compare monitoring plans.", icon: "🔒" },
  ];
  if (p.neighborhood.hoaFee && p.neighborhood.hoaFee > 0) {
    base.push({ type: "HOA Dues", provider: `${p.neighborhood.name} HOA`, avgMonthlyCost: p.neighborhood.hoaFee, setupFee: 350, leadDays: 0, required: true, tip: "Set up autopay to avoid late fees that can lead to liens.", icon: "🏘️" });
  }
  return base;
}

// ── Service Providers ─────────────────────────────────────────────────────

function generateProviders(p: Property): ServiceProvider[] {
  return [
    { category: "Moving Companies", name: "Two Men and a Truck", type: "Full Service", rating: 4.6, reviewCount: 892, priceRange: "$$", note: "USDOT licensed, background-checked movers", availableNow: true },
    { category: "Moving Companies", name: "U-Haul", type: "DIY Truck Rental", rating: 3.9, reviewCount: 2341, priceRange: "$", note: "Best for local moves. Reserve early on weekends.", availableNow: true },
    { category: "Cleaning Services", name: "MaidPro", type: "Move-In Deep Clean", rating: 4.8, reviewCount: 445, priceRange: "$$", note: "Specializes in move-in/out cleaning. Insured & bonded.", availableNow: true },
    { category: "Cleaning Services", name: "The Maids", type: "Move-In Deep Clean", rating: 4.7, reviewCount: 318, priceRange: "$$", note: "Team-based service. Bring their own supplies.", availableNow: false },
    { category: "Locksmiths", name: `${p.city} Lock & Key`, type: "Re-key / New Locks", rating: 4.9, reviewCount: 187, priceRange: "$", note: "Same-day service. $18/lock re-key. Bonded & licensed.", availableNow: true },
    { category: "Home Security", name: "SimpliSafe", type: "DIY Smart Security", rating: 4.5, reviewCount: 12409, priceRange: "$", note: "No contract. 60-day trial. Professional monitoring $18/mo.", availableNow: true },
    { category: "Home Security", name: "ADT", type: "Professional Install", rating: 4.2, reviewCount: 8721, priceRange: "$$$", note: "3-year contract. 24/7 monitoring. Works with smart home.", availableNow: true },
    { category: "HVAC Service", name: "One Hour Heating & Air", type: "Tune-Up & Inspection", rating: 4.7, reviewCount: 654, priceRange: "$$", note: "On-time guarantee. Service agreements available.", availableNow: true },
    { category: "Internet", name: "AT&T Fiber", type: "Fiber Broadband", rating: 4.4, reviewCount: 3219, priceRange: "$$", note: "Symmetrical speeds. No data caps. Check availability.", availableNow: true },
    { category: "Internet", name: "Xfinity", type: "Cable Broadband", rating: 3.8, reviewCount: 7841, priceRange: "$$", note: "Widely available. Watch for promotional rate expiration.", availableNow: true },
  ];
}

// ── State-specific notes ───────────────────────────────────────────────────

function getStateNotes(p: Property): string[] {
  const notes: string[] = [];
  if (p.state === "TX") {
    notes.push("Texas: File homestead exemption by April 30 with your county appraisal district (forms at HCAD.org / DCAD.org / TCAD.org).");
    notes.push("Texas: No state income tax — update payroll forms to remove any state withholding.");
    notes.push("Texas: Vehicle registration must be updated within 30 days. Texas DPS requires in-person visit for new residents.");
    notes.push("Texas: If in a HOA, TX Property Code §202 limits some restrictions — know your rights.");
  } else if (p.state === "TN") {
    notes.push("Tennessee: No state income tax on wages (Hall Tax fully repealed 2021).");
    notes.push("Tennessee: Homestead exemption: up to $5,000 in property value (limited). File with county.");
    notes.push("Tennessee: Vehicle must be registered within 30 days. Emissions test required in some counties.");
  } else if (p.state === "CO") {
    notes.push("Colorado: File for Senior Homestead Exemption or standard exemption at county assessor.");
    notes.push("Colorado: Vehicle registration in 90 days. Emissions testing required in metro areas.");
    notes.push("Colorado: State income tax is flat 4.55%. Update withholding if relocating from no-tax state.");
  } else if (p.state === "NC") {
    notes.push("North Carolina: Homestead Exclusion available for elderly/disabled. Standard exclusion: $45,000.");
    notes.push("North Carolina: Vehicle registration within 30 days. NC also requires new inspection.");
    notes.push("North Carolina: Flat 5.25% state income tax. Update employer withholding forms.");
  } else if (p.state === "GA") {
    notes.push("Georgia: File homestead exemption by April 1 with county tax commissioner.");
    notes.push("Georgia: New residents must register vehicles within 30 days. TAVT (title tax) is a one-time fee.");
    notes.push("Georgia: State income tax on a graduated scale. Update W-4 if relocating from no-tax state.");
  } else if (p.state === "NV") {
    notes.push("Nevada: No state income tax. Update payroll to remove any state withholding.");
    notes.push("Nevada: Vehicle registration within 30 days. Emissions test required in Clark County.");
    notes.push("Nevada: No homestead exemption filing — assessed value caps provide protection automatically.");
  } else if (p.state === "FL") {
    notes.push("Florida: File homestead exemption by March 1 with county property appraiser.");
    notes.push("Florida: No state income tax. Remove any state withholding from payroll.");
    notes.push("Florida: Must establish Florida domicile within 6 months to benefit from asset protection laws.");
  } else if (p.state === "MN") {
    notes.push("Minnesota: File for Homestead Market Value Exclusion by Dec 31 through county assessor.");
    notes.push("Minnesota: Vehicle registration within 60 days.");
    notes.push("Minnesota: State income tax is among the highest — graduated up to 9.85%. Update withholding.");
  }
  notes.push(`${p.state}: Confirm local school district boundaries at the district website — zoning can differ from neighborhood lines.`);
  return notes;
}

// ── Cost Summary ──────────────────────────────────────────────────────────

function generateCostSummary(p: Property): { label: string; low: number; high: number }[] {
  return [
    { label: "Professional movers", low: Math.round(p.sqft * 0.8), high: Math.round(p.sqft * 1.5) },
    { label: "Move-in deep cleaning", low: 150, high: 400 },
    { label: "Lock re-key (all locks)", low: 80, high: 200 },
    { label: "Utility setup deposits & fees", low: 50, high: 200 },
    { label: "Internet installation", low: 0, high: 100 },
    { label: "HVAC service + filter replacement", low: 100, high: 250 },
    { label: "Home security system", low: 100, high: 500 },
    { label: "Minor repairs / touch-ups", low: 200, high: 800 },
    { label: "Overnight essentials / supplies", low: 100, high: 300 },
  ];
}

// ── Main Generator ────────────────────────────────────────────────────────

export function generateMoveTimeline(p: Property): MoveTimeline {
  const totalMinutes = ALL_TASKS.reduce((s, t) => s + t.estimatedMinutes, 0);
  return {
    property: p,
    closeDate: "2025-07-15",
    moveDate: "2025-07-18",
    tasks: ALL_TASKS,
    utilities: generateUtilities(p),
    providers: generateProviders(p),
    totalTasks: ALL_TASKS.length,
    estimatedSetupHours: Math.round(totalMinutes / 60),
    stateSpecificNotes: getStateNotes(p),
    costSummary: generateCostSummary(p),
  };
}

export { ALL_TASKS };
export type { MoveTask as Task };
