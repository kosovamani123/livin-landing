export interface Neighborhood {
  slug: string;
  name: string;
  city: string;
  state: string;
  zip: string;
  description: string;
  trajectory: "Rising" | "Stable" | "Declining" | "Emerging";
  scores: {
    opportunity: number;   // 0–100 proprietary index
    safety: number;        // 0–100
    schools: number;       // 0–100
    walkability: number;   // 0–100
    transit: number;       // 0–100
    floodRisk: number;     // 0–100 (100 = no risk)
    appreciation: number;  // 0–100
    affordability: number; // 0–100
  };
  stats: {
    medianPrice: number;
    pricePerSqft: number;
    avgDaysOnMarket: number;
    listToSaleRatio: number;   // % (100 = asking price)
    rentalYield: number;       // %
    ownerOccupied: number;     // %
    medianAge: number;
    medianIncome: number;
    population: number;
    populationGrowth: number;  // % 5-year
  };
  details: {
    floodZone: string;
    hoaDensity: "Low" | "Medium" | "High";
    permitActivity: "Low" | "Moderate" | "High";
    schoolDistrict: string;
    topSchools: string[];
    crimeVsCity: string;        // e.g. "32% below city average"
    transitLines: string[];
    walkHighlights: string[];
  };
  trends: {
    // 7 years of annual data points
    medianPriceHistory: number[];   // absolute values
    crimeIndexHistory: number[];    // 100 = base year, lower = improving
    schoolRatingHistory: number[];  // 1–10
    years: number[];
  };
  investorSuitability: "Excellent" | "Good" | "Fair" | "Poor";
  ownerSuitability: "Excellent" | "Good" | "Fair" | "Poor";
  comparables: string[];  // slugs
  tags: string[];
  opportunityZone: boolean;
  hotMarket: boolean;
}

const THIS_YEAR = 2025;
const YEARS = [THIS_YEAR - 6, THIS_YEAR - 5, THIS_YEAR - 4, THIS_YEAR - 3, THIS_YEAR - 2, THIS_YEAR - 1, THIS_YEAR];

export const NEIGHBORHOODS: Neighborhood[] = [
  {
    slug: "south-congress-austin-tx",
    name: "South Congress",
    city: "Austin", state: "TX", zip: "78704",
    description: "Austin's most walkable corridor — eclectic shops, award-winning restaurants, and a tight-knit community that's seen explosive appreciation without losing its character.",
    trajectory: "Rising",
    scores: { opportunity: 82, safety: 72, schools: 80, walkability: 85, transit: 68, floodRisk: 91, appreciation: 90, affordability: 42 },
    stats: { medianPrice: 720000, pricePerSqft: 485, avgDaysOnMarket: 12, listToSaleRatio: 101.2, rentalYield: 4.8, ownerOccupied: 54, medianAge: 34, medianIncome: 98000, population: 22400, populationGrowth: 18.4 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Low", permitActivity: "High", schoolDistrict: "Austin ISD", topSchools: ["Bowie High School (8/10)", "Fulmore Middle (7/10)", "Travis Heights Elementary (9/10)"], crimeVsCity: "18% below Austin average", transitLines: ["CapMetro Route 1", "MetroRapid 803"], walkHighlights: ["Congress Ave corridor", "South Lamar restaurants", "Zilker Park access"] },
    trends: { years: YEARS, medianPriceHistory: [390000, 430000, 520000, 630000, 690000, 705000, 720000], crimeIndexHistory: [100, 96, 91, 88, 85, 83, 82], schoolRatingHistory: [7.2, 7.4, 7.6, 7.8, 7.9, 8.0, 8.0] },
    investorSuitability: "Good", ownerSuitability: "Excellent",
    comparables: ["east-austin-tx", "bouldin-creek-austin-tx", "the-gulch-nashville-tn"],
    tags: ["Walkable", "Nightlife", "Strong Appreciation", "No HOA Heavy"],
    opportunityZone: false, hotMarket: true,
  },
  {
    slug: "east-austin-tx",
    name: "East Austin",
    city: "Austin", state: "TX", zip: "78702",
    description: "The transformation story of the decade. Once undervalued, East Austin is now Austin's creative hub — a mix of original residents, new development, and some of the best food in the city.",
    trajectory: "Rising",
    scores: { opportunity: 88, safety: 65, schools: 72, walkability: 78, transit: 74, floodRisk: 80, appreciation: 95, affordability: 36 },
    stats: { medianPrice: 650000, pricePerSqft: 520, avgDaysOnMarket: 8, listToSaleRatio: 103.5, rentalYield: 5.2, ownerOccupied: 42, medianAge: 31, medianIncome: 88000, population: 31200, populationGrowth: 27.6 },
    details: { floodZone: "Zone AE (moderate — verify insurance)", hoaDensity: "Low", permitActivity: "High", schoolDistrict: "Austin ISD", topSchools: ["LBJ High School (7/10)", "Martin Middle (7/10)", "Govalle Elementary (8/10)"], crimeVsCity: "8% above Austin average — improving", transitLines: ["CapMetro Route 7", "MetroRapid 801"], walkHighlights: ["6th Street entertainment", "East Cesar Chavez dining", "Rainey Street access"] },
    trends: { years: YEARS, medianPriceHistory: [280000, 340000, 430000, 530000, 590000, 625000, 650000], crimeIndexHistory: [100, 97, 93, 90, 87, 84, 83], schoolRatingHistory: [6.5, 6.8, 7.0, 7.1, 7.2, 7.2, 7.2] },
    investorSuitability: "Excellent", ownerSuitability: "Good",
    comparables: ["south-congress-austin-tx", "oak-cliff-dallas-tx", "west-side-beltline-atlanta-ga"],
    tags: ["Highest Appreciation", "Investor Favorite", "Gentrifying", "STR Hotspot"],
    opportunityZone: false, hotMarket: true,
  },
  {
    slug: "the-gulch-nashville-tn",
    name: "The Gulch",
    city: "Nashville", state: "TN", zip: "37203",
    description: "Nashville's premier walkable urban neighborhood — LEED-certified buildings, rooftop bars, and a skyline that keeps growing. Strong STR demand year-round.",
    trajectory: "Stable",
    scores: { opportunity: 74, safety: 70, schools: 72, walkability: 91, transit: 65, floodRisk: 88, appreciation: 72, affordability: 38 },
    stats: { medianPrice: 520000, pricePerSqft: 420, avgDaysOnMarket: 19, listToSaleRatio: 98.8, rentalYield: 5.6, ownerOccupied: 38, medianAge: 32, medianIncome: 92000, population: 14800, populationGrowth: 9.2 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "High", permitActivity: "Moderate", schoolDistrict: "Metro Nashville Public Schools", topSchools: ["Hillsboro High (7/10)", "West End Middle (7/10)"], crimeVsCity: "12% below Nashville average", transitLines: ["WeGo Route 1", "WeGo Route 3"], walkHighlights: ["12 South corridor", "Honky Tonk Highway", "Pedestrian Bridge"] },
    trends: { years: YEARS, medianPriceHistory: [360000, 395000, 430000, 470000, 500000, 510000, 520000], crimeIndexHistory: [100, 96, 92, 90, 89, 88, 88], schoolRatingHistory: [6.8, 7.0, 7.0, 7.1, 7.2, 7.2, 7.2] },
    investorSuitability: "Excellent", ownerSuitability: "Good",
    comparables: ["south-congress-austin-tx", "midtown-atlanta-ga", "lower-highland-denver-co"],
    tags: ["Best STR Market", "High Walkability", "Condo Heavy", "Entertainment District"],
    opportunityZone: false, hotMarket: false,
  },
  {
    slug: "plaza-midwood-charlotte-nc",
    name: "Plaza Midwood",
    city: "Charlotte", state: "NC", zip: "28205",
    description: "Charlotte's most diverse and rapidly appreciating neighborhood. Eclectic independent businesses, award-winning restaurants, and Victorian architecture — 2 miles from Uptown.",
    trajectory: "Rising",
    scores: { opportunity: 86, safety: 76, schools: 84, walkability: 74, transit: 62, floodRisk: 93, appreciation: 88, affordability: 58 },
    stats: { medianPrice: 495000, pricePerSqft: 310, avgDaysOnMarket: 7, listToSaleRatio: 102.8, rentalYield: 5.4, ownerOccupied: 58, medianAge: 35, medianIncome: 84000, population: 18600, populationGrowth: 22.1 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Low", permitActivity: "High", schoolDistrict: "Charlotte-Mecklenburg Schools", topSchools: ["Myers Park High (9/10)", "Eastway Middle (8/10)", "Shamrock Gardens Elementary (9/10)"], crimeVsCity: "24% below Charlotte average", transitLines: ["CATS Route 9", "CATS Route 26"], walkHighlights: ["Central Ave dining", "Common Market", "Freedom Park access"] },
    trends: { years: YEARS, medianPriceHistory: [240000, 285000, 340000, 400000, 445000, 475000, 495000], crimeIndexHistory: [100, 95, 89, 85, 82, 80, 76], schoolRatingHistory: [7.5, 7.7, 7.9, 8.1, 8.3, 8.4, 8.4] },
    investorSuitability: "Excellent", ownerSuitability: "Excellent",
    comparables: ["east-austin-tx", "five-points-denver-co", "old-fourth-ward-atlanta-ga"],
    tags: ["Top Schools", "No HOA Heavy", "Strong Value", "Family Friendly"],
    opportunityZone: false, hotMarket: true,
  },
  {
    slug: "lower-highland-denver-co",
    name: "LoHi (Lower Highland)",
    city: "Denver", state: "CO", zip: "80211",
    description: "Denver's hottest neighborhood for young professionals and investors — panoramic mountain views, the best restaurant per-capita density in the city, and walkability that rivals coastal metros.",
    trajectory: "Stable",
    scores: { opportunity: 78, safety: 74, schools: 76, walkability: 87, transit: 70, floodRisk: 90, appreciation: 76, affordability: 34 },
    stats: { medianPrice: 680000, pricePerSqft: 420, avgDaysOnMarket: 11, listToSaleRatio: 100.5, rentalYield: 4.6, ownerOccupied: 52, medianAge: 33, medianIncome: 104000, population: 16200, populationGrowth: 8.8 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Medium", permitActivity: "Moderate", schoolDistrict: "Denver Public Schools", topSchools: ["North High School (8/10)", "Skinner Middle (7/10)", "Bryant-Webster Elementary (8/10)"], crimeVsCity: "14% below Denver average", transitLines: ["RTD Route 32", "RTD Route 44"], walkHighlights: ["Tennyson Street corridor", "Highlands Square", "Confluence Park"] },
    trends: { years: YEARS, medianPriceHistory: [480000, 525000, 580000, 630000, 655000, 665000, 680000], crimeIndexHistory: [100, 96, 93, 90, 88, 87, 86], schoolRatingHistory: [7.0, 7.2, 7.3, 7.5, 7.6, 7.6, 7.6] },
    investorSuitability: "Good", ownerSuitability: "Excellent",
    comparables: ["the-gulch-nashville-tn", "south-congress-austin-tx", "five-points-denver-co"],
    tags: ["Mountain Views", "Restaurant Row", "High Walkability", "Young Professionals"],
    opportunityZone: false, hotMarket: false,
  },
  {
    slug: "oak-cliff-dallas-tx",
    name: "Oak Cliff",
    city: "Dallas", state: "TX", zip: "75208",
    description: "Dallas's most exciting Opportunity Zone play — a culturally rich neighborhood with deep roots, accelerating investment, and price appreciation that's just getting started.",
    trajectory: "Emerging",
    scores: { opportunity: 91, safety: 62, schools: 68, walkability: 72, transit: 66, floodRisk: 85, appreciation: 85, affordability: 78 },
    stats: { medianPrice: 365000, pricePerSqft: 235, avgDaysOnMarket: 10, listToSaleRatio: 101.8, rentalYield: 6.2, ownerOccupied: 48, medianAge: 33, medianIncome: 64000, population: 28400, populationGrowth: 14.6 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Low", permitActivity: "High", schoolDistrict: "Dallas ISD", topSchools: ["Sunset High School (6/10)", "Greiner Middle (6/10)", "Stevens Park Elementary (7/10)"], crimeVsCity: "6% above Dallas average — improving rapidly", transitLines: ["DART Oak Cliff Streetcar", "DART Route 408"], walkHighlights: ["Bishop Arts District", "Jefferson Blvd", "Stevens Park Golf Course"] },
    trends: { years: YEARS, medianPriceHistory: [195000, 225000, 265000, 305000, 335000, 350000, 365000], crimeIndexHistory: [100, 97, 94, 91, 89, 87, 85], schoolRatingHistory: [5.8, 6.0, 6.2, 6.4, 6.5, 6.7, 6.8] },
    investorSuitability: "Excellent", ownerSuitability: "Good",
    comparables: ["east-austin-tx", "west-side-beltline-atlanta-ga", "north-nashville-tn"],
    tags: ["Opportunity Zone", "Highest Yield", "Emerging Market", "Bishop Arts"],
    opportunityZone: true, hotMarket: false,
  },
  {
    slug: "old-fourth-ward-atlanta-ga",
    name: "Old Fourth Ward",
    city: "Atlanta", state: "GA", zip: "30312",
    description: "Atlanta's transformation story — the BeltLine's Eastside Trail runs through the heart of this historic neighborhood. Former industrial sites converted to luxury lofts, breweries, and the city's best green space.",
    trajectory: "Rising",
    scores: { opportunity: 84, safety: 67, schools: 70, walkability: 80, transit: 72, floodRisk: 82, appreciation: 86, affordability: 55 },
    stats: { medianPrice: 540000, pricePerSqft: 355, avgDaysOnMarket: 9, listToSaleRatio: 102.1, rentalYield: 5.4, ownerOccupied: 46, medianAge: 34, medianIncome: 91000, population: 19800, populationGrowth: 31.2 },
    details: { floodZone: "Zone X / Zone AE (check address)", hoaDensity: "Medium", permitActivity: "High", schoolDistrict: "Atlanta Public Schools", topSchools: ["Grady High School (8/10)", "David T Howard Middle (7/10)", "Hope-Hill Elementary (7/10)"], crimeVsCity: "10% above Atlanta average — trending down", transitLines: ["MARTA Blue/Green Line", "MARTA Route 816"], walkHighlights: ["BeltLine Eastside Trail", "Ponce City Market", "Krog Street Market"] },
    trends: { years: YEARS, medianPriceHistory: [295000, 345000, 410000, 475000, 510000, 525000, 540000], crimeIndexHistory: [100, 96, 92, 89, 87, 85, 84], schoolRatingHistory: [6.5, 6.7, 6.9, 7.0, 7.0, 7.0, 7.0] },
    investorSuitability: "Excellent", ownerSuitability: "Good",
    comparables: ["east-austin-tx", "plaza-midwood-charlotte-nc", "the-gulch-nashville-tn"],
    tags: ["BeltLine Access", "Fastest Growing", "Loft Living", "Ponce City Market"],
    opportunityZone: false, hotMarket: true,
  },
  {
    slug: "north-hills-raleigh-nc",
    name: "North Hills",
    city: "Raleigh", state: "NC", zip: "27609",
    description: "Raleigh's premier family neighborhood — consistently top-ranked schools, virtually no crime relative to the metro, and walkable town center anchored by North Hills Mall redevelopment.",
    trajectory: "Stable",
    scores: { opportunity: 76, safety: 91, schools: 93, walkability: 68, transit: 55, floodRisk: 95, appreciation: 74, affordability: 62 },
    stats: { medianPrice: 580000, pricePerSqft: 285, avgDaysOnMarket: 6, listToSaleRatio: 103.2, rentalYield: 4.4, ownerOccupied: 72, medianAge: 39, medianIncome: 118000, population: 24600, populationGrowth: 11.4 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Medium", permitActivity: "Moderate", schoolDistrict: "Wake County Public Schools", topSchools: ["Sanderson High School (9/10)", "Oberlin Middle (9/10)", "Lacy Elementary (9/10)"], crimeVsCity: "54% below Raleigh average", transitLines: ["GoRaleigh Route 5", "GoRaleigh Route 13"], walkHighlights: ["North Hills Town Center", "Crabtree Valley Mall", "Shelley Lake Greenway"] },
    trends: { years: YEARS, medianPriceHistory: [390000, 420000, 465000, 515000, 550000, 565000, 580000], crimeIndexHistory: [100, 97, 95, 93, 92, 91, 91], schoolRatingHistory: [8.8, 8.9, 9.0, 9.1, 9.2, 9.3, 9.3] },
    investorSuitability: "Good", ownerSuitability: "Excellent",
    comparables: ["plaza-midwood-charlotte-nc", "lower-highland-denver-co", "summerlin-las-vegas-nv"],
    tags: ["Top Schools", "Safest Neighborhood", "Family First", "Low Crime"],
    opportunityZone: false, hotMarket: false,
  },
  {
    slug: "summerlin-las-vegas-nv",
    name: "Summerlin South",
    city: "Las Vegas", state: "NV", zip: "89117",
    description: "Las Vegas's most livable master-planned community — Red Rock Canyon access, top schools, and Nevada's zero income tax benefit make this a standout for remote workers and retirees.",
    trajectory: "Stable",
    scores: { opportunity: 72, safety: 86, schools: 84, walkability: 52, transit: 38, floodRisk: 97, appreciation: 70, affordability: 64 },
    stats: { medianPrice: 580000, pricePerSqft: 260, avgDaysOnMarket: 18, listToSaleRatio: 98.5, rentalYield: 4.8, ownerOccupied: 68, medianAge: 42, medianIncome: 102000, population: 38200, populationGrowth: 6.8 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "High", permitActivity: "Low", schoolDistrict: "Clark County School District", topSchools: ["Palo Verde High School (8/10)", "Sig Rogich Middle (8/10)", "Bonner Elementary (8/10)"], crimeVsCity: "48% below Las Vegas average", transitLines: ["RTC Route 206", "RTC Route 218"], walkHighlights: ["Downtown Summerlin", "Red Rock Canyon NCA", "Trail system 150+ miles"] },
    trends: { years: YEARS, medianPriceHistory: [380000, 410000, 465000, 530000, 560000, 572000, 580000], crimeIndexHistory: [100, 98, 96, 94, 93, 92, 92], schoolRatingHistory: [7.8, 8.0, 8.1, 8.2, 8.3, 8.4, 8.4] },
    investorSuitability: "Good", ownerSuitability: "Excellent",
    comparables: ["north-hills-raleigh-nc", "lower-highland-denver-co"],
    tags: ["No State Income Tax", "Master Planned", "Red Rock Views", "Safe & Family"],
    opportunityZone: false, hotMarket: false,
  },
  {
    slug: "bouldin-creek-austin-tx",
    name: "Bouldin Creek",
    city: "Austin", state: "TX", zip: "78704",
    description: "Austin's most cherished neighborhood — a quiet, tree-lined grid minutes from downtown with an exceptionally strong community identity and severe supply constraints driving appreciation.",
    trajectory: "Stable",
    scores: { opportunity: 79, safety: 78, schools: 82, walkability: 82, transit: 66, floodRisk: 84, appreciation: 80, affordability: 28 },
    stats: { medianPrice: 890000, pricePerSqft: 565, avgDaysOnMarket: 14, listToSaleRatio: 99.8, rentalYield: 3.8, ownerOccupied: 64, medianAge: 37, medianIncome: 124000, population: 11400, populationGrowth: 4.2 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Low", permitActivity: "Low", schoolDistrict: "Austin ISD", topSchools: ["Bowie High School (8/10)", "Covington Middle (8/10)", "Bouldin Creek Elementary (9/10)"], crimeVsCity: "28% below Austin average", transitLines: ["CapMetro Route 1", "CapMetro Route 3"], walkHighlights: ["South Congress Ave", "Ladybird Lake Hike-and-Bike", "Barton Springs Pool"] },
    trends: { years: YEARS, medianPriceHistory: [550000, 620000, 720000, 830000, 870000, 880000, 890000], crimeIndexHistory: [100, 96, 93, 90, 88, 87, 86], schoolRatingHistory: [7.8, 8.0, 8.1, 8.2, 8.2, 8.2, 8.2] },
    investorSuitability: "Fair", ownerSuitability: "Excellent",
    comparables: ["south-congress-austin-tx", "lower-highland-denver-co"],
    tags: ["Premium Location", "Supply Constrained", "Lady Bird Lake", "Low Crime"],
    opportunityZone: false, hotMarket: false,
  },
  {
    slug: "five-points-denver-co",
    name: "Five Points",
    city: "Denver", state: "CO", zip: "80205",
    description: "Denver's historic jazz district is having its moment — Opportunity Zone designation, RiNo spillover demand, and one of the last affordable entry points to the urban core.",
    trajectory: "Emerging",
    scores: { opportunity: 89, safety: 60, schools: 68, walkability: 76, transit: 78, floodRisk: 88, appreciation: 88, affordability: 68 },
    stats: { medianPrice: 420000, pricePerSqft: 295, avgDaysOnMarket: 11, listToSaleRatio: 101.5, rentalYield: 6.0, ownerOccupied: 38, medianAge: 32, medianIncome: 68000, population: 16800, populationGrowth: 18.6 },
    details: { floodZone: "Zone X (minimal risk)", hoaDensity: "Low", permitActivity: "High", schoolDistrict: "Denver Public Schools", topSchools: ["Manual High School (6/10)", "Whittier K-8 (7/10)"], crimeVsCity: "12% above Denver average — improving", transitLines: ["RTD W Line", "RTD Route 28", "RTD Route 43"], walkHighlights: ["RiNo Art District", "Curtis Park", "Larimer Street"] },
    trends: { years: YEARS, medianPriceHistory: [225000, 268000, 315000, 365000, 395000, 410000, 420000], crimeIndexHistory: [100, 96, 93, 90, 87, 85, 84], schoolRatingHistory: [5.8, 6.0, 6.2, 6.3, 6.5, 6.7, 6.8] },
    investorSuitability: "Excellent", ownerSuitability: "Good",
    comparables: ["oak-cliff-dallas-tx", "east-austin-tx", "old-fourth-ward-atlanta-ga"],
    tags: ["Opportunity Zone", "RiNo Spillover", "Highest Potential", "Jazz Heritage"],
    opportunityZone: true, hotMarket: false,
  },
  {
    slug: "old-northeast-st-pete-fl",
    name: "Old Northeast",
    city: "St. Petersburg", state: "FL", zip: "33704",
    description: "Tampa Bay's most desirable neighborhood — brick streets, waterfront parks, and some of Florida's best preserved bungalow architecture. Walking distance to downtown St. Pete.",
    trajectory: "Rising",
    scores: { opportunity: 73, safety: 78, schools: 76, walkability: 76, transit: 58, floodRisk: 62, appreciation: 82, affordability: 32 },
    stats: { medianPrice: 780000, pricePerSqft: 395, avgDaysOnMarket: 16, listToSaleRatio: 99.2, rentalYield: 4.2, ownerOccupied: 68, medianAge: 41, medianIncome: 108000, population: 14200, populationGrowth: 12.8 },
    details: { floodZone: "Zone AE (moderate — flood insurance required)", hoaDensity: "Low", permitActivity: "Moderate", schoolDistrict: "Pinellas County Schools", topSchools: ["St. Petersburg High (7/10)", "John Hopkins Middle (7/10)", "North Shore Elementary (8/10)"], crimeVsCity: "22% below St. Pete average", transitLines: ["PSTA Route 18", "PSTA Route 300"], walkHighlights: ["North Shore Park", "Downtown St. Pete", "Saturday Morning Market"] },
    trends: { years: YEARS, medianPriceHistory: [420000, 490000, 570000, 670000, 720000, 755000, 780000], crimeIndexHistory: [100, 96, 93, 91, 89, 88, 87], schoolRatingHistory: [7.0, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6] },
    investorSuitability: "Good", ownerSuitability: "Excellent",
    comparables: ["bouldin-creek-austin-tx", "lower-highland-denver-co"],
    tags: ["Waterfront Access", "Historic Architecture", "Flood Zone — Review Insurance", "Downtown Adjacent"],
    opportunityZone: false, hotMarket: false,
  },
];

export function getNeighborhood(slug: string): Neighborhood | undefined {
  return NEIGHBORHOODS.find(n => n.slug === slug);
}

export function searchNeighborhoods(query: string): Neighborhood[] {
  if (!query) return NEIGHBORHOODS;
  const q = query.toLowerCase();
  return NEIGHBORHOODS.filter(n =>
    n.name.toLowerCase().includes(q) ||
    n.city.toLowerCase().includes(q) ||
    n.state.toLowerCase().includes(q) ||
    n.zip.includes(q) ||
    n.tags.some(t => t.toLowerCase().includes(q))
  );
}

const TRAJECTORY_ORDER = { Rising: 0, Emerging: 1, Stable: 2, Declining: 3 };

export function sortNeighborhoods(
  neighborhoods: Neighborhood[],
  sort: "opportunity" | "appreciation" | "safety" | "schools" | "affordability" | "yield" | "trajectory"
): Neighborhood[] {
  return [...neighborhoods].sort((a, b) => {
    if (sort === "opportunity") return b.scores.opportunity - a.scores.opportunity;
    if (sort === "appreciation") return b.scores.appreciation - a.scores.appreciation;
    if (sort === "safety") return b.scores.safety - a.scores.safety;
    if (sort === "schools") return b.scores.schools - a.scores.schools;
    if (sort === "affordability") return b.scores.affordability - a.scores.affordability;
    if (sort === "yield") return b.stats.rentalYield - a.stats.rentalYield;
    if (sort === "trajectory") return TRAJECTORY_ORDER[a.trajectory] - TRAJECTORY_ORDER[b.trajectory];
    return 0;
  });
}
