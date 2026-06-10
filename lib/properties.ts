export type LifeStage = "first-time" | "upsizer" | "investor" | "retiree" | "";

export interface Property {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  yearBuilt: number;
  type: "Single Family" | "Condo" | "Townhouse" | "Multi-Family";
  daysOnMarket: number;
  pricePerSqft: number;
  imageColor: string; // placeholder bg color
  neighborhood: {
    name: string;
    walkScore: number;
    schoolRating: number; // 1–10
    crimeScore: number;   // 1–10 (10 = safest)
    floodRisk: "Low" | "Moderate" | "High";
    hoaFee: number | null;
    opportunityScore: number; // 1–100
  };
  tags: string[];
  capRate?: number;       // for investment properties
  rentEstimate?: number;  // monthly
  matchReasons: Record<LifeStage, string[]>;
}

export const PROPERTIES: Property[] = [
  {
    id: "p1",
    address: "2847 Maple Grove Dr",
    city: "Austin", state: "TX", zip: "78704",
    price: 485000, beds: 3, baths: 2, sqft: 1820, yearBuilt: 2018,
    type: "Single Family", daysOnMarket: 8, pricePerSqft: 267,
    imageColor: "#1a2a3a",
    neighborhood: { name: "South Congress", walkScore: 82, schoolRating: 8, crimeScore: 7, floodRisk: "Low", hoaFee: null, opportunityScore: 74 },
    tags: ["No HOA", "Updated Kitchen", "Solar Panels"],
    rentEstimate: 2950, capRate: 5.1,
    matchReasons: {
      "first-time": ["Under $500K with no HOA", "8/10 school district", "Low flood risk zone"],
      upsizer: ["Updated finishes", "South Congress walkability", "Room to grow"],
      investor: ["5.1% cap rate estimate", "Strong STR market (Austin)", "$2,950/mo rent estimate"],
      retiree: ["Single story layout", "Low maintenance", "Walk to restaurants"],
      "": ["Strong neighborhood scores", "Low flood risk", "No HOA"],
    },
  },
  {
    id: "p2",
    address: "510 Riverside Blvd #12C",
    city: "Nashville", state: "TN", zip: "37201",
    price: 389000, beds: 2, baths: 2, sqft: 1240, yearBuilt: 2021,
    type: "Condo", daysOnMarket: 14, pricePerSqft: 314,
    imageColor: "#1e2535",
    neighborhood: { name: "The Gulch", walkScore: 91, schoolRating: 7, crimeScore: 6, floodRisk: "Low", hoaFee: 420, opportunityScore: 68 },
    tags: ["Rooftop Pool", "Concierge", "City Views"],
    rentEstimate: 2600, capRate: 5.8,
    matchReasons: {
      "first-time": ["Lock-and-leave lifestyle", "No yard maintenance", "Strong resale market"],
      upsizer: ["Upgrade from starter", "Luxury amenities", "High walkability"],
      investor: ["5.8% cap rate", "Top STR city", "Strong occupancy rates"],
      retiree: ["Concierge building", "No maintenance", "Walk to everything"],
      "": ["High walkability score", "New construction", "Strong rental demand"],
    },
  },
  {
    id: "p3",
    address: "1423 Elmwood Ave",
    city: "Charlotte", state: "NC", zip: "28205",
    price: 524000, beds: 4, baths: 3, sqft: 2450, yearBuilt: 2015,
    type: "Single Family", daysOnMarket: 3, pricePerSqft: 214,
    imageColor: "#1a2840",
    neighborhood: { name: "Plaza Midwood", walkScore: 76, schoolRating: 9, crimeScore: 8, floodRisk: "Low", hoaFee: null, opportunityScore: 81 },
    tags: ["Top Schools", "Fenced Yard", "3-Car Garage"],
    rentEstimate: 3200, capRate: 4.8,
    matchReasons: {
      "first-time": ["9/10 school district", "No HOA", "Below Charlotte average PSF"],
      upsizer: ["4 beds + 3 baths", "Top school zone", "3-car garage"],
      investor: ["Strong family rental demand", "Low vacancy market", "$3,200/mo estimate"],
      retiree: ["Single level main floor", "Quiet neighborhood", "Low crime score 8/10"],
      "": ["Top-rated schools", "High opportunity score", "No HOA"],
    },
  },
  {
    id: "p4",
    address: "88 Harbor View Ct",
    city: "St. Petersburg", state: "FL", zip: "33701",
    price: 698000, beds: 3, baths: 2, sqft: 1980, yearBuilt: 2019,
    type: "Single Family", daysOnMarket: 21, pricePerSqft: 352,
    imageColor: "#0f2235",
    neighborhood: { name: "Old Northeast", walkScore: 73, schoolRating: 7, crimeScore: 6, floodRisk: "Moderate", hoaFee: null, opportunityScore: 62 },
    tags: ["Waterfront Views", "Outdoor Kitchen", "Boat Access"],
    rentEstimate: 4200, capRate: 5.2,
    matchReasons: {
      "first-time": ["Note: moderate flood zone — review insurance costs", "Strong appreciation market"],
      upsizer: ["Waterfront lifestyle upgrade", "Outdoor entertainment", "Boat access"],
      investor: ["Top STR market", "5.2% cap rate", "$4,200/mo rent estimate"],
      retiree: ["Waterfront lifestyle", "Warm climate", "Outdoor living"],
      "": ["Waterfront access", "Strong rental income", "Outdoor amenities"],
    },
  },
  {
    id: "p5",
    address: "3312 Oak Park Ln",
    city: "Raleigh", state: "NC", zip: "27612",
    price: 412000, beds: 3, baths: 2.5, sqft: 1960, yearBuilt: 2017,
    type: "Townhouse", daysOnMarket: 6, pricePerSqft: 210,
    imageColor: "#18283a",
    neighborhood: { name: "North Hills", walkScore: 68, schoolRating: 9, crimeScore: 9, floodRisk: "Low", hoaFee: 185, opportunityScore: 77 },
    tags: ["Top Schools", "HOA Maintained", "Attached Garage"],
    rentEstimate: 2650, capRate: 5.4,
    matchReasons: {
      "first-time": ["Under $450K with top schools", "9/10 crime score", "Low-maintenance townhome"],
      upsizer: ["9/10 school district", "Move-in ready", "Safe neighborhood"],
      investor: ["5.4% cap rate", "Strong Raleigh demand", "$2,650/mo estimate"],
      retiree: ["HOA handles exterior", "Safe area 9/10", "Low crime"],
      "": ["Excellent schools", "Very safe neighborhood", "Low flood risk"],
    },
  },
  {
    id: "p6",
    address: "2201 W. 6th St #405",
    city: "Austin", state: "TX", zip: "78703",
    price: 575000, beds: 2, baths: 2, sqft: 1180, yearBuilt: 2022,
    type: "Condo", daysOnMarket: 11, pricePerSqft: 487,
    imageColor: "#1d2b3a",
    neighborhood: { name: "West 6th", walkScore: 93, schoolRating: 8, crimeScore: 7, floodRisk: "Low", hoaFee: 550, opportunityScore: 70 },
    tags: ["New Construction", "Rooftop Terrace", "EV Charging"],
    rentEstimate: 3400, capRate: 5.1,
    matchReasons: {
      "first-time": ["New construction warranty", "Walkable neighborhood", "No maintenance surprises"],
      upsizer: ["Premium finishes", "Best walkability in Austin", "Rooftop terrace"],
      investor: ["Top STR market", "5.1% cap rate", "$3,400/mo estimate"],
      retiree: ["Zero maintenance", "Walk to restaurants", "Concierge services"],
      "": ["Highest walkability", "New construction", "Prime Austin location"],
    },
  },
  {
    id: "p7",
    address: "947 Briar Ridge Rd",
    city: "Denver", state: "CO", zip: "80218",
    price: 648000, beds: 4, baths: 3, sqft: 2680, yearBuilt: 2014,
    type: "Single Family", daysOnMarket: 5, pricePerSqft: 242,
    imageColor: "#162235",
    neighborhood: { name: "Congress Park", walkScore: 85, schoolRating: 8, crimeScore: 8, floodRisk: "Low", hoaFee: null, opportunityScore: 79 },
    tags: ["Mountain Views", "Updated Kitchen", "No HOA"],
    rentEstimate: 3800, capRate: 4.9,
    matchReasons: {
      "first-time": ["Strong Denver appreciation history", "No HOA", "8/10 schools"],
      upsizer: ["4 beds, mountain views", "Congress Park walkability", "Updated kitchen"],
      investor: ["4.9% cap rate", "Strong long-term rental demand", "$3,800/mo estimate"],
      retiree: ["Single level option", "Walk to shops", "Mountain lifestyle"],
      "": ["Mountain views", "No HOA", "High walk score"],
    },
  },
  {
    id: "p8",
    address: "1182 Peachtree Hills Ave",
    city: "Atlanta", state: "GA", zip: "30305",
    price: 725000, beds: 5, baths: 4, sqft: 3200, yearBuilt: 2016,
    type: "Single Family", daysOnMarket: 18, pricePerSqft: 227,
    imageColor: "#1c2a3c",
    neighborhood: { name: "Buckhead", walkScore: 71, schoolRating: 9, crimeScore: 7, floodRisk: "Low", hoaFee: null, opportunityScore: 72 },
    tags: ["Top Schools", "Pool", "Chef Kitchen"],
    rentEstimate: 4500, capRate: 4.6,
    matchReasons: {
      "first-time": ["Note: above typical first-time range but top schools"],
      upsizer: ["5 beds, pool, chef kitchen", "Top Buckhead school zone", "Room for family"],
      investor: ["Atlanta appreciation market", "4.6% cap rate", "$4,500/mo estimate"],
      retiree: ["Pool + outdoor living", "Low maintenance landscaping", "Prestige neighborhood"],
      "": ["Pool + luxury finishes", "Top school district", "Strong appreciation"],
    },
  },
  {
    id: "p9",
    address: "303 River Park Dr #7B",
    city: "Phoenix", state: "AZ", zip: "85016",
    price: 342000, beds: 2, baths: 2, sqft: 1120, yearBuilt: 2020,
    type: "Condo", daysOnMarket: 9, pricePerSqft: 305,
    imageColor: "#1f2d3a",
    neighborhood: { name: "Biltmore", walkScore: 69, schoolRating: 7, crimeScore: 8, floodRisk: "Low", hoaFee: 310, opportunityScore: 65 },
    tags: ["Resort Pool", "Lock & Leave", "Golf Nearby"],
    rentEstimate: 2200, capRate: 5.6,
    matchReasons: {
      "first-time": ["Under $350K", "Move-in ready", "Low-maintenance lifestyle"],
      upsizer: ["Resort amenities upgrade", "Biltmore prestige", "Lock and leave"],
      investor: ["5.6% cap rate", "Phoenix STR market", "$2,200/mo estimate"],
      retiree: ["Resort-style pool", "No maintenance", "Warm climate year-round"],
      "": ["Resort amenities", "Low flood risk", "Strong rental yield"],
    },
  },
  {
    id: "p10",
    address: "5621 Oak Cliff Blvd",
    city: "Dallas", state: "TX", zip: "75208",
    price: 388000, beds: 3, baths: 2, sqft: 1640, yearBuilt: 2019,
    type: "Single Family", daysOnMarket: 12, pricePerSqft: 237,
    imageColor: "#1a2535",
    neighborhood: { name: "Oak Cliff", walkScore: 74, schoolRating: 7, crimeScore: 7, floodRisk: "Low", hoaFee: null, opportunityScore: 83 },
    tags: ["Opportunity Zone", "No HOA", "Renovated"],
    rentEstimate: 2400, capRate: 5.4,
    matchReasons: {
      "first-time": ["Under $400K no HOA", "Strong appreciation zone", "Move-in ready"],
      upsizer: ["Renovated finishes", "Growing neighborhood", "No HOA"],
      investor: ["Opportunity Zone tax benefits", "5.4% cap rate", "High opportunity score 83"],
      retiree: ["Single level", "Low maintenance", "Walkable area"],
      "": ["Opportunity Zone", "High appreciation potential", "No HOA"],
    },
  },
  {
    id: "p11",
    address: "1840 NW 23rd Ave",
    city: "Portland", state: "OR", zip: "97210",
    price: 549000, beds: 3, baths: 2, sqft: 1780, yearBuilt: 2012,
    type: "Single Family", daysOnMarket: 7, pricePerSqft: 308,
    imageColor: "#162030",
    neighborhood: { name: "Alphabet District", walkScore: 92, schoolRating: 8, crimeScore: 7, floodRisk: "Low", hoaFee: null, opportunityScore: 71 },
    tags: ["Walk Score 92", "No HOA", "Bike Friendly"],
    rentEstimate: 3100, capRate: 4.7,
    matchReasons: {
      "first-time": ["92 walk score", "No HOA", "Strong Portland market"],
      upsizer: ["Walkable urban lifestyle", "8/10 schools", "Established neighborhood"],
      investor: ["4.7% cap rate", "Strong rental demand", "$3,100/mo estimate"],
      retiree: ["Walk to everything", "Bike-friendly streets", "Active community"],
      "": ["Highest walkability", "No HOA", "Strong schools"],
    },
  },
  {
    id: "p12",
    address: "7702 Sunridge Ct",
    city: "Las Vegas", state: "NV", zip: "89117",
    price: 465000, beds: 4, baths: 3, sqft: 2320, yearBuilt: 2018,
    type: "Single Family", daysOnMarket: 16, pricePerSqft: 200,
    imageColor: "#1b2a3c",
    neighborhood: { name: "Summerlin South", walkScore: 55, schoolRating: 8, crimeScore: 8, floodRisk: "Low", hoaFee: 140, opportunityScore: 66 },
    tags: ["No State Income Tax", "Pool", "Top Schools"],
    rentEstimate: 2900, capRate: 5.3,
    matchReasons: {
      "first-time": ["No state income tax advantage", "8/10 schools", "Under $500K"],
      upsizer: ["4 beds + pool", "Top school zone", "Nevada tax benefits"],
      investor: ["5.3% cap rate", "No state income tax on rental income", "$2,900/mo estimate"],
      retiree: ["No state income tax", "Pool + outdoor living", "Gated community feel"],
      "": ["No state income tax", "Pool", "Top school district"],
    },
  },
];

export function scoreMatch(property: Property, lifeStage: LifeStage, filters: Filters): number {
  let score = 50;
  if (lifeStage === "first-time") {
    if (property.price < 450000) score += 20;
    if (property.neighborhood.schoolRating >= 8) score += 15;
    if (!property.neighborhood.hoaFee) score += 10;
    if (property.neighborhood.floodRisk === "Low") score += 5;
  } else if (lifeStage === "investor") {
    if ((property.capRate ?? 0) >= 5.5) score += 25;
    if ((property.capRate ?? 0) >= 5.0) score += 10;
    if (property.neighborhood.opportunityScore >= 75) score += 15;
  } else if (lifeStage === "upsizer") {
    if (property.beds >= 4) score += 20;
    if (property.sqft >= 2000) score += 15;
    if (property.neighborhood.schoolRating >= 8) score += 15;
  } else if (lifeStage === "retiree") {
    if (property.type === "Condo") score += 15;
    if (property.neighborhood.walkScore >= 75) score += 20;
    if (property.neighborhood.crimeScore >= 8) score += 15;
  }
  return Math.min(score, 99);
}

export interface Filters {
  priceMin: number;
  priceMax: number;
  bedsMin: number;
  type: string;
  floodRisk: string;
  hoaOnly: boolean;
  noHoaOnly: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  priceMin: 0,
  priceMax: 2000000,
  bedsMin: 0,
  type: "all",
  floodRisk: "all",
  hoaOnly: false,
  noHoaOnly: false,
};

export function applyFilters(properties: Property[], filters: Filters, search: string): Property[] {
  return properties.filter(p => {
    if (p.price < filters.priceMin || p.price > filters.priceMax) return false;
    if (p.beds < filters.bedsMin) return false;
    if (filters.type !== "all" && p.type !== filters.type) return false;
    if (filters.floodRisk !== "all" && p.neighborhood.floodRisk !== filters.floodRisk) return false;
    if (filters.noHoaOnly && p.neighborhood.hoaFee !== null) return false;
    if (filters.hoaOnly && p.neighborhood.hoaFee === null) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!p.city.toLowerCase().includes(q) && !p.state.toLowerCase().includes(q) &&
          !p.neighborhood.name.toLowerCase().includes(q) && !p.address.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}
