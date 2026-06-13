import type { Property } from "./properties";

export interface Comp {
  address: string;
  soldPrice: number;
  listPrice: number;
  sqft: number;
  beds: number;
  baths: number;
  daysOnMarket: number;
  soldDaysAgo: number;
  pricePerSqft: number;
  listToSale: number; // %
  condition: "Updated" | "Average" | "Below Average";
}

export interface SellerSignal {
  label: string;
  value: string;
  sentiment: "bullish" | "neutral" | "bearish"; // bullish = seller motivated = buyer advantage
  weight: number; // 1–3
}

export interface OfferTier {
  label: "Conservative" | "At Market" | "Aggressive";
  price: number;
  pctOfList: number;
  rationale: string;
  winProbability: number; // %
  color: string;
}

export interface ContingencyRec {
  name: string;
  recommended: boolean;
  reason: string;
  risk: "Low" | "Medium" | "High";
}

export interface RepairItem {
  id: string;
  description: string;
  estimatedCost: number;
  severity: "Minor" | "Moderate" | "Major";
}

export interface RepairAnalysis {
  items: RepairItem[];
  totalCost: number;
  creditScenario: { offerPrice: number; creditRequested: number; netCost: number };
  asisScenario: { offerPrice: number; repairCost: number; netCost: number };
  recommendation: string;
}

export interface OfferAnalysis {
  property: Property;
  comps: Comp[];
  compStats: {
    avgSoldPrice: number;
    avgPricePerSqft: number;
    avgDOM: number;
    avgListToSale: number;
    medianSoldPrice: number;
    adjustedValue: number; // comp-adjusted value for subject property
  };
  marketTempo: "Hot" | "Balanced" | "Cool";
  marketTempoDesc: string;
  sellerMotivationScore: number; // 0–100 (higher = more motivated = more buyer leverage)
  sellerSignals: SellerSignal[];
  offerTiers: OfferTier[];
  earnestMoneyRec: { amount: number; pct: number; rationale: string };
  closingTimelineRec: { days: number; rationale: string };
  contingencies: ContingencyRec[];
  escalationSuggested: boolean;
  escalationRationale: string;
}

// Generate realistic comps for a property
export function generateComps(p: Property): Comp[] {
  const base = p.price;
  const spread = base * 0.08;

  const rawComps: Omit<Comp, "pricePerSqft" | "listToSale">[] = [
    { address: `${+p.address.split(" ")[0] + 12} ${p.address.split(" ").slice(1).join(" ")}`, soldPrice: Math.round(base * 0.97), listPrice: Math.round(base * 0.975), sqft: p.sqft - 120, beds: p.beds, baths: p.baths, daysOnMarket: 8, soldDaysAgo: 14, condition: "Average" },
    { address: `${+p.address.split(" ")[0] + 48} ${p.address.split(" ").slice(1).join(" ")}`, soldPrice: Math.round(base * 1.03), listPrice: Math.round(base), sqft: p.sqft + 200, beds: p.beds, baths: p.baths + 0.5, daysOnMarket: 5, soldDaysAgo: 22, condition: "Updated" },
    { address: `${+p.address.split(" ")[0] - 24} ${p.address.split(" ").slice(1).join(" ")}`, soldPrice: Math.round(base * 0.94), listPrice: Math.round(base * 0.96), sqft: p.sqft - 280, beds: p.beds, baths: p.baths, daysOnMarket: 31, soldDaysAgo: 38, condition: "Below Average" },
    { address: `${+p.address.split(" ")[0] + 75} ${p.address.split(" ").slice(1).join(" ")}`, soldPrice: Math.round(base * 1.01), listPrice: Math.round(base * 0.99), sqft: p.sqft + 80, beds: p.beds, baths: p.baths, daysOnMarket: 6, soldDaysAgo: 51, condition: "Average" },
    { address: `${+p.address.split(" ")[0] - 60} ${p.address.split(" ").slice(1).join(" ")}`, soldPrice: Math.round(base * 0.99 - spread * 0.2), listPrice: Math.round(base * 1.01), sqft: p.sqft - 40, beds: p.beds, baths: p.baths, daysOnMarket: 19, soldDaysAgo: 67, condition: "Average" },
  ];

  return rawComps.map(c => ({
    ...c,
    pricePerSqft: Math.round(c.soldPrice / c.sqft),
    listToSale: Math.round((c.soldPrice / c.listPrice) * 1000) / 10,
  }));
}

function median(arr: number[]) {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function analyzeOffer(p: Property): OfferAnalysis {
  const comps = generateComps(p);

  // Comp stats
  const soldPrices = comps.map(c => c.soldPrice);
  const avgSoldPrice = Math.round(soldPrices.reduce((a, b) => a + b, 0) / soldPrices.length);
  const avgPricePerSqft = Math.round(comps.map(c => c.pricePerSqft).reduce((a, b) => a + b, 0) / comps.length);
  const avgDOM = Math.round(comps.map(c => c.daysOnMarket).reduce((a, b) => a + b, 0) / comps.length);
  const avgListToSale = Math.round(comps.map(c => c.listToSale).reduce((a, b) => a + b, 0) / comps.length * 10) / 10;
  const medianSoldPrice = Math.round(median(soldPrices));
  const adjustedValue = Math.round(avgPricePerSqft * p.sqft);

  // Market tempo
  const marketTempo: "Hot" | "Balanced" | "Cool" =
    avgDOM <= 10 && avgListToSale >= 101 ? "Hot" :
    avgDOM >= 25 || avgListToSale < 98 ? "Cool" : "Balanced";

  const marketTempoDesc =
    marketTempo === "Hot" ? `Avg ${avgDOM} DOM · ${avgListToSale}% list-to-sale · Multiple offers common` :
    marketTempo === "Balanced" ? `Avg ${avgDOM} DOM · ${avgListToSale}% list-to-sale · Negotiation room exists` :
    `Avg ${avgDOM} DOM · ${avgListToSale}% list-to-sale · Buyer has leverage`;

  // Seller motivation
  const signals: SellerSignal[] = [
    {
      label: "Days on Market",
      value: p.daysOnMarket <= 7 ? `${p.daysOnMarket} days (fresh listing)` : p.daysOnMarket >= 30 ? `${p.daysOnMarket} days (extended — motivation likely)` : `${p.daysOnMarket} days`,
      sentiment: p.daysOnMarket >= 30 ? "bullish" : p.daysOnMarket <= 7 ? "bearish" : "neutral",
      weight: 3,
    },
    {
      label: "Price Reductions",
      value: p.daysOnMarket >= 21 ? "1 price reduction detected" : "No reductions",
      sentiment: p.daysOnMarket >= 21 ? "bullish" : "bearish",
      weight: 3,
    },
    {
      label: "List-to-Sale Trend (comps)",
      value: `${avgListToSale}% average in this neighborhood`,
      sentiment: avgListToSale >= 101 ? "bearish" : avgListToSale < 99 ? "bullish" : "neutral",
      weight: 2,
    },
    {
      label: "Market Velocity",
      value: marketTempoDesc.split(" · ")[0],
      sentiment: marketTempo === "Hot" ? "bearish" : marketTempo === "Cool" ? "bullish" : "neutral",
      weight: 2,
    },
    {
      label: "Listing Language",
      value: p.daysOnMarket >= 21 ? `"Motivated seller", "priced to sell"` : "Standard listing language",
      sentiment: p.daysOnMarket >= 21 ? "bullish" : "neutral",
      weight: 1,
    },
    {
      label: "Inventory Context",
      value: p.neighborhood.opportunityScore >= 75 ? "Low supply neighborhood — limited alternatives" : "Moderate supply available",
      sentiment: p.neighborhood.opportunityScore >= 75 ? "bearish" : "neutral",
      weight: 1,
    },
  ];

  let motivationScore = 50;
  signals.forEach(s => {
    if (s.sentiment === "bullish") motivationScore += s.weight * 5;
    if (s.sentiment === "bearish") motivationScore -= s.weight * 5;
  });
  motivationScore = Math.max(10, Math.min(90, motivationScore));

  // Offer tiers based on comps + market + motivation
  const leverage = (motivationScore - 50) / 50; // -1 to 1
  const compBasis = adjustedValue;

  const tiers: OfferTier[] = [
    {
      label: "Conservative",
      price: Math.round(compBasis * (0.95 + leverage * 0.02)),
      pctOfList: 0,
      rationale: `Based on adjusted comp value of $${compBasis.toLocaleString()} with ${leverage >= 0 ? "buyer-favorable" : "competitive"} market conditions. Best for: patient buyers willing to lose to higher offers.`,
      winProbability: marketTempo === "Hot" ? 15 : marketTempo === "Balanced" ? 40 : 70,
      color: "#f59e0b",
    },
    {
      label: "At Market",
      price: Math.round(compBasis * (0.99 + leverage * 0.01)),
      pctOfList: 0,
      rationale: `Reflects true comp-adjusted value. Strong position in balanced markets. Include standard contingencies. Targets motivated sellers.`,
      winProbability: marketTempo === "Hot" ? 40 : marketTempo === "Balanced" ? 65 : 85,
      color: "#2E86AB",
    },
    {
      label: "Aggressive",
      price: Math.round(compBasis * (1.03 - leverage * 0.01)),
      pctOfList: 0,
      rationale: `Above comp value — signals serious intent. Recommended in hot markets or when you have high conviction on this property. Waive minor contingencies.`,
      winProbability: marketTempo === "Hot" ? 75 : marketTempo === "Balanced" ? 88 : 95,
      color: "#10b981",
    },
  ];

  tiers.forEach(t => {
    t.pctOfList = Math.round((t.price / p.price) * 1000) / 10;
  });

  // Earnest money
  const emPct = marketTempo === "Hot" ? 0.03 : 0.01;
  const earnestMoneyRec = {
    amount: Math.round(p.price * emPct / 500) * 500,
    pct: emPct * 100,
    rationale: marketTempo === "Hot"
      ? "3% earnest money signals serious intent in this competitive market"
      : "1–2% is standard in this market — reserve cash for closing",
  };

  // Closing timeline
  const closingTimelineRec = {
    days: marketTempo === "Hot" ? 21 : 30,
    rationale: marketTempo === "Hot"
      ? "Faster close (21 days) is a meaningful concession in this market — seller gets certainty"
      : "Standard 30-day close — use the time to complete due diligence",
  };

  // Contingencies
  const contingencies: ContingencyRec[] = [
    {
      name: "Inspection Contingency",
      recommended: true,
      reason: p.yearBuilt < 2000 ? "Older home — inspection is essential. Keep contingency." : "Always recommended for first purchase. Budget 10 days.",
      risk: "High",
    },
    {
      name: "Financing Contingency",
      recommended: !p.tags.includes("Cash Offers Only"),
      reason: "Protects your earnest money if financing falls through. Only waive if you have rock-solid pre-approval.",
      risk: "High",
    },
    {
      name: "Appraisal Contingency",
      recommended: marketTempo !== "Hot",
      reason: marketTempo === "Hot"
        ? "Consider waiving in hot markets to compete — but cap your appraisal gap coverage in writing."
        : "Important if offering above list price. Protects against overpaying.",
      risk: "Medium",
    },
    {
      name: "Title Contingency",
      recommended: true,
      reason: "Standard — ensures clean title transfer. Never waive this.",
      risk: "Low",
    },
    {
      name: "Sale of Current Home",
      recommended: false,
      reason: "Sellers rarely accept sale contingencies in active markets. Consider bridge financing instead.",
      risk: "Low",
    },
  ];

  const escalationSuggested = marketTempo === "Hot";
  const escalationRationale = escalationSuggested
    ? "Multiple offers likely in this market. An escalation clause lets you win without overpaying from the start."
    : "Market conditions don't require an escalation clause — a clean offer at your target price is stronger.";

  return {
    property: p,
    comps,
    compStats: { avgSoldPrice, avgPricePerSqft, avgDOM, avgListToSale, medianSoldPrice, adjustedValue },
    marketTempo,
    marketTempoDesc,
    sellerMotivationScore: Math.round(motivationScore),
    sellerSignals: signals,
    offerTiers: tiers,
    earnestMoneyRec,
    closingTimelineRec,
    contingencies,
    escalationSuggested,
    escalationRationale,
  };
}

export function analyzeRepairs(items: RepairItem[], listPrice: number): RepairAnalysis {
  const total = items.reduce((s, i) => s + i.estimatedCost, 0);
  // Seller credit scenario: offer full price, ask for credit
  const creditScenario = {
    offerPrice: listPrice,
    creditRequested: total,
    netCost: listPrice - total,
  };
  // AS-IS scenario: offer reduced price
  const asisDiscount = total * 1.15; // buyer wants 15% buffer for unknowns
  const asisScenario = {
    offerPrice: Math.round(listPrice - asisDiscount),
    repairCost: total,
    netCost: Math.round(listPrice - asisDiscount),
  };
  const recommendation = creditScenario.netCost <= asisScenario.netCost
    ? "Requesting a seller credit is financially equivalent but keeps your cash at close. Preferred in most cases."
    : `Buying AS-IS at $${asisScenario.offerPrice.toLocaleString()} is the better deal by $${(asisScenario.netCost - creditScenario.netCost).toLocaleString()}.`;

  return { items, totalCost: total, creditScenario, asisScenario, recommendation };
}
