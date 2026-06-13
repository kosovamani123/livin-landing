"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { analyzeOffer, analyzeRepairs, type OfferTier, type RepairItem } from "@/lib/offer";

function fmt(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}
function fmtFull(n: number) {
  return `$${n.toLocaleString()}`;
}
function pct(n: number) {
  return `${n > 0 ? "+" : ""}${n.toFixed(1)}%`;
}

const TEMPO_COLOR: Record<string, string> = {
  Hot: "text-red-400",
  Balanced: "text-[#2E86AB]",
  Cool: "text-emerald-400",
};

const SENTIMENT_ICON = { bullish: "↑", neutral: "→", bearish: "↓" };
const SENTIMENT_COLOR = { bullish: "text-emerald-400", neutral: "text-white/50", bearish: "text-red-400" };

const TIER_BG: Record<string, string> = {
  Conservative: "border-amber-500/30 bg-amber-500/5",
  "At Market": "border-[#2E86AB]/40 bg-[#2E86AB]/8",
  Aggressive: "border-emerald-500/30 bg-emerald-500/5",
};

// Repair severity colors
const SEV_COLOR = { Minor: "text-[#2E86AB]", Moderate: "text-amber-400", Major: "text-red-400" };

const DEFAULT_REPAIRS: RepairItem[] = [
  { id: "r1", description: "HVAC service / filter replacement", estimatedCost: 350, severity: "Minor" },
  { id: "r2", description: "Roof — minor flashing repair", estimatedCost: 1200, severity: "Moderate" },
  { id: "r3", description: "Water heater replacement", estimatedCost: 1800, severity: "Moderate" },
];

export default function OfferDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);

  const [selectedTier, setSelectedTier] = useState<OfferTier["label"]>("At Market");
  const [escIncrement, setEscIncrement] = useState(2500);
  const [escCap, setEscCap] = useState(0);
  const [closingDays, setClosingDays] = useState(30);
  const [contingencies, setContingencies] = useState<Record<string, boolean>>({});
  const [repairs, setRepairs] = useState<RepairItem[]>(DEFAULT_REPAIRS);
  const [newRepairDesc, setNewRepairDesc] = useState("");
  const [newRepairCost, setNewRepairCost] = useState(0);
  const [newRepairSev, setNewRepairSev] = useState<RepairItem["severity"]>("Minor");
  const [showOffer, setShowOffer] = useState(false);
  const [activeTab, setActiveTab] = useState<"strategy" | "comps" | "escalation" | "repairs" | "contingencies">("strategy");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏠</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/offer" className="text-[#2E86AB] hover:underline">← Back to offer builder</Link>
        </div>
      </div>
    );
  }

  const analysis = analyzeOffer(property);
  const repairAnalysis = analyzeRepairs(repairs, property.price);
  const chosenTier = analysis.offerTiers.find(t => t.label === selectedTier)!;
  const contingencyState = analysis.contingencies.reduce((acc, c) => {
    acc[c.name] = c.name in contingencies ? contingencies[c.name] : c.recommended;
    return acc;
  }, {} as Record<string, boolean>);
  const escCapDefault = chosenTier.price + 15000;

  const motivationColor =
    analysis.sellerMotivationScore >= 65 ? "text-emerald-400" :
    analysis.sellerMotivationScore >= 40 ? "text-amber-400" : "text-red-400";

  const motivationLabel =
    analysis.sellerMotivationScore >= 65 ? "Motivated Seller" :
    analysis.sellerMotivationScore >= 40 ? "Neutral Position" : "Strong Seller";

  const tabs = [
    { id: "strategy", label: "Offer Strategy" },
    { id: "comps", label: "Comp Analysis" },
    { id: "escalation", label: "Escalation Clause" },
    { id: "repairs", label: "Repair Credit" },
    { id: "contingencies", label: "Contingencies" },
  ] as const;

  function addRepair() {
    if (!newRepairDesc || newRepairCost <= 0) return;
    setRepairs(prev => [...prev, { id: `r${Date.now()}`, description: newRepairDesc, estimatedCost: newRepairCost, severity: newRepairSev }]);
    setNewRepairDesc(""); setNewRepairCost(0);
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/offer" className="text-white/40 text-sm hover:text-white/70 transition-colors">← All Properties</Link>
          <div className="ml-auto flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
              analysis.marketTempo === "Hot" ? "bg-red-500/15 border-red-500/30 text-red-400" :
              analysis.marketTempo === "Cool" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" :
              "bg-[#2E86AB]/15 border-[#2E86AB]/30 text-[#2E86AB]"
            }`}>{analysis.marketTempo} Market</span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Property header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-36 w-full md:w-52 rounded-xl shrink-0 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative z-10 text-white font-bold text-xl">{fmt(property.price)}</div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-3">{property.city}, {property.state} {property.zip} · {property.type} · Built {property.yearBuilt}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <span className="text-white/60">{property.beds} bd · {property.baths} ba · {property.sqft.toLocaleString()} sqft · ${property.pricePerSqft}/sqft</span>
              </div>
              <div className="flex gap-2 mt-3 flex-wrap">
                <span className="text-xs text-white/40 border border-white/10 bg-white/5 px-2.5 py-1 rounded-full">{property.daysOnMarket} days on market</span>
                {property.tags.map(t => (
                  <span key={t} className="text-xs text-white/40 border border-white/10 bg-white/5 px-2.5 py-1 rounded-full">{t}</span>
                ))}
              </div>
            </div>

            {/* Key indicators */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-48">
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className={`text-xl font-bold ${motivationColor}`}>{analysis.sellerMotivationScore}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Seller Motivation</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className={`text-xl font-bold ${TEMPO_COLOR[analysis.marketTempo]}`}>{analysis.marketTempo}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Market Tempo</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{fmt(analysis.compStats.adjustedValue)}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Comp-Adj. Value</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{analysis.compStats.avgDOM}d</div>
                <div className="text-white/35 text-[10px] mt-0.5">Avg Comp DOM</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 flex-wrap border-b border-white/5 pb-0">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all border-b-2 ${
                activeTab === tab.id
                  ? "text-[#2E86AB] border-[#2E86AB]"
                  : "text-white/40 border-transparent hover:text-white/70"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── STRATEGY TAB ── */}
        {activeTab === "strategy" && (
          <div className="grid md:grid-cols-3 gap-5">
            {/* Offer tiers */}
            <div className="md:col-span-2 space-y-3">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">AI Offer Strategy — Select Your Position</div>
              {analysis.offerTiers.map(tier => (
                <button key={tier.label} onClick={() => setSelectedTier(tier.label)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all ${
                    selectedTier === tier.label
                      ? `${TIER_BG[tier.label]} ring-1 ring-offset-0` + (tier.label === "Conservative" ? " ring-amber-500/40" : tier.label === "At Market" ? " ring-[#2E86AB]/40" : " ring-emerald-500/40")
                      : "bg-white/[0.02] border-white/5 hover:border-white/15"
                  }`}>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-bold text-white">{tier.label}</span>
                        <span className="text-xs text-white/40">{tier.pctOfList}% of list price</span>
                      </div>
                      <div className="text-2xl font-bold" style={{ color: tier.color }}>{fmtFull(tier.price)}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-white/40 mb-0.5">Est. Win Probability</div>
                      <div className="text-xl font-bold" style={{ color: tier.color }}>{tier.winProbability}%</div>
                    </div>
                  </div>
                  {/* Win probability bar */}
                  <div className="w-full bg-white/5 rounded-full h-1.5 mb-3 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${tier.winProbability}%`, background: tier.color }} />
                  </div>
                  <p className="text-white/50 text-xs leading-relaxed">{tier.rationale}</p>
                </button>
              ))}

              {/* Seller motivation signals */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 mt-1">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Seller Motivation Signals</div>
                  <div>
                    <span className={`font-bold text-lg ${motivationColor}`}>{analysis.sellerMotivationScore}/100 </span>
                    <span className={`text-xs ${motivationColor}`}>— {motivationLabel}</span>
                  </div>
                </div>
                <div className="space-y-2.5">
                  {analysis.sellerSignals.map(s => (
                    <div key={s.label} className="flex items-start gap-3">
                      <span className={`font-bold text-sm shrink-0 w-4 ${SENTIMENT_COLOR[s.sentiment]}`}>
                        {SENTIMENT_ICON[s.sentiment]}
                      </span>
                      <div className="flex-1">
                        <span className="text-white/60 text-xs font-medium">{s.label}: </span>
                        <span className="text-white/45 text-xs">{s.value}</span>
                      </div>
                      <div className="flex gap-0.5 shrink-0">
                        {Array.from({ length: s.weight }).map((_, i) => (
                          <div key={i} className={`w-1.5 h-1.5 rounded-full ${SENTIMENT_COLOR[s.sentiment].replace("text-", "bg-").replace("/50", "")}`} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-[10px] text-white/25">Signal weight: ●●● high · ●● medium · ● low</div>
              </div>
            </div>

            {/* Right panel: summary + terms */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Offer Summary</div>
                <div className="space-y-3 text-sm">
                  <Row label="Offer Price" value={fmtFull(chosenTier.price)} highlight />
                  <Row label="List Price" value={fmtFull(property.price)} />
                  <Row label="vs. Comp Value" value={pct((chosenTier.price - analysis.compStats.adjustedValue) / analysis.compStats.adjustedValue * 100)} />
                  <Row label="Earnest Money" value={fmtFull(analysis.earnestMoneyRec.amount)} />
                  <Row label="Close in" value={`${analysis.closingTimelineRec.days} days`} />
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Earnest Money</div>
                <div className="text-2xl font-bold text-white mb-1">{fmtFull(analysis.earnestMoneyRec.amount)}</div>
                <div className="text-white/30 text-xs mb-2">{analysis.earnestMoneyRec.pct}% of purchase price</div>
                <p className="text-white/45 text-xs leading-relaxed">{analysis.earnestMoneyRec.rationale}</p>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Closing Timeline</div>
                <div className="text-2xl font-bold text-white mb-1">{analysis.closingTimelineRec.days} days</div>
                <p className="text-white/45 text-xs leading-relaxed">{analysis.closingTimelineRec.rationale}</p>
              </div>

              <button onClick={() => setShowOffer(v => !v)}
                className="w-full bg-[#2E86AB] hover:bg-[#247496] text-white font-semibold py-3 rounded-xl transition-all text-sm">
                {showOffer ? "Hide" : "Generate"} Offer Letter →
              </button>

              {showOffer && (
                <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-xs text-white/60 leading-relaxed font-mono">
                  <div className="text-white/30 mb-2">— OFFER SUMMARY —</div>
                  <div>Property: {property.address}, {property.city}, {property.state}</div>
                  <div>Purchase Price: {fmtFull(chosenTier.price)}</div>
                  <div>Earnest Money: {fmtFull(analysis.earnestMoneyRec.amount)}</div>
                  <div>Close Date: {analysis.closingTimelineRec.days} days from acceptance</div>
                  <div>Contingencies: {Object.entries(contingencyState).filter(([, v]) => v).map(([k]) => k).join(", ") || "None"}</div>
                  {analysis.escalationSuggested && <div>Escalation: +${escIncrement.toLocaleString()} increments up to {fmtFull(escCap || escCapDefault)}</div>}
                  <div className="text-white/20 mt-2">— Review with your agent before submitting —</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── COMPS TAB ── */}
        {activeTab === "comps" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Avg Sold Price", value: fmtFull(analysis.compStats.avgSoldPrice) },
                { label: "Median Sold Price", value: fmtFull(analysis.compStats.medianSoldPrice) },
                { label: "Avg $/sqft", value: `$${analysis.compStats.avgPricePerSqft}` },
                { label: "Avg List-to-Sale", value: `${analysis.compStats.avgListToSale}%` },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <div className="text-xl font-bold text-white mb-0.5">{s.value}</div>
                  <div className="text-white/35 text-xs">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <div className="text-xs text-white/40 uppercase tracking-widest">Comparable Sales (Last 90 Days)</div>
                <div className="text-xs text-white/25">Subject: {fmtFull(property.price)} list · {property.sqft.toLocaleString()} sqft</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Address", "Sold Price", "$/sqft", "Beds/Ba", "Sqft", "DOM", "Sold", "L:S Ratio", "Condition"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-3 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {analysis.comps.map((c, i) => {
                      const diff = ((c.soldPrice - property.price) / property.price * 100);
                      return (
                        <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                          <td className="px-4 py-3 text-white/70 whitespace-nowrap text-xs">{c.address}, {property.city}</td>
                          <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                            {fmtFull(c.soldPrice)}
                            <span className={`ml-1 text-xs ${diff >= 0 ? "text-emerald-400" : "text-red-400"}`}>{pct(diff)}</span>
                          </td>
                          <td className="px-4 py-3 text-white/60">${c.pricePerSqft}</td>
                          <td className="px-4 py-3 text-white/60 whitespace-nowrap">{c.beds}bd {c.baths}ba</td>
                          <td className="px-4 py-3 text-white/60">{c.sqft.toLocaleString()}</td>
                          <td className="px-4 py-3">
                            <span className={c.daysOnMarket <= 7 ? "text-red-400" : c.daysOnMarket >= 21 ? "text-emerald-400" : "text-amber-400"}>
                              {c.daysOnMarket}d
                            </span>
                          </td>
                          <td className="px-4 py-3 text-white/40 text-xs whitespace-nowrap">{c.soldDaysAgo}d ago</td>
                          <td className="px-4 py-3">
                            <span className={c.listToSale >= 101 ? "text-red-400" : c.listToSale < 99 ? "text-emerald-400" : "text-white/60"}>
                              {c.listToSale}%
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={c.condition === "Updated" ? "text-emerald-400" : c.condition === "Below Average" ? "text-amber-400" : "text-white/50"} style={{ fontSize: "11px" }}>
                              {c.condition}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {/* Subject property row */}
                    <tr className="bg-[#2E86AB]/5 border-t border-[#2E86AB]/20">
                      <td className="px-4 py-3 text-[#2E86AB] font-medium whitespace-nowrap text-xs">★ {property.address} (subject)</td>
                      <td className="px-4 py-3 font-bold text-[#2E86AB]">{fmtFull(property.price)} list</td>
                      <td className="px-4 py-3 text-[#2E86AB]">${property.pricePerSqft}</td>
                      <td className="px-4 py-3 text-white/60">{property.beds}bd {property.baths}ba</td>
                      <td className="px-4 py-3 text-white/60">{property.sqft.toLocaleString()}</td>
                      <td className="px-4 py-3 text-white/60">{property.daysOnMarket}d</td>
                      <td className="px-4 py-3 text-white/30 text-xs">Active</td>
                      <td className="px-4 py-3 text-white/30">—</td>
                      <td className="px-4 py-3 text-white/30 text-xs">Subject</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-4 border-t border-white/5 bg-[#2E86AB]/5">
                <div className="text-xs text-white/50">
                  <span className="text-[#2E86AB] font-medium">Comp-adjusted value: {fmtFull(analysis.compStats.adjustedValue)}</span>
                  {" "}— calculated as avg $/sqft × subject sqft, adjusted for condition.
                  {property.price > analysis.compStats.adjustedValue
                    ? ` List price is ${pct((property.price - analysis.compStats.adjustedValue) / analysis.compStats.adjustedValue * 100)} above comp value.`
                    : ` List price is ${pct((property.price - analysis.compStats.adjustedValue) / analysis.compStats.adjustedValue * 100)} below comp value — potential underpricing.`}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ESCALATION TAB ── */}
        {activeTab === "escalation" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-5">
              <div className={`p-5 rounded-2xl border ${analysis.escalationSuggested ? "bg-[#2E86AB]/10 border-[#2E86AB]/30" : "bg-white/[0.02] border-white/5"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-lg ${analysis.escalationSuggested ? "text-[#2E86AB]" : "text-white/40"}`}>
                    {analysis.escalationSuggested ? "✦" : "○"}
                  </span>
                  <span className="font-semibold text-white">Escalation Clause {analysis.escalationSuggested ? "Recommended" : "Not Required"}</span>
                </div>
                <p className="text-white/55 text-sm leading-relaxed">{analysis.escalationRationale}</p>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 space-y-5">
                <div className="text-xs text-white/40 uppercase tracking-widest">Configure Escalation</div>

                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-white/60">Starting Offer (from Strategy tab)</span>
                    <span className="font-semibold text-[#2E86AB]">{fmtFull(chosenTier.price)}</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-white/60">Escalation Increment</span>
                    <span className="font-semibold text-white">${escIncrement.toLocaleString()}</span>
                  </div>
                  <input type="range" min={1000} max={10000} step={500} value={escIncrement}
                    onChange={e => setEscIncrement(+e.target.value)}
                    className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-[#2E86AB] cursor-pointer" />
                  <div className="flex justify-between text-[10px] text-white/20 mt-1">
                    <span>$1,000</span><span>$10,000</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-white/60">Maximum Cap</span>
                    <span className="font-semibold text-white">{fmtFull(escCap || escCapDefault)}</span>
                  </div>
                  <input type="range" min={chosenTier.price} max={chosenTier.price + 50000} step={1000}
                    value={escCap || escCapDefault}
                    onChange={e => setEscCap(+e.target.value)}
                    className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-[#2E86AB] cursor-pointer" />
                  <div className="flex justify-between text-[10px] text-white/20 mt-1">
                    <span>Starting offer</span><span>{fmt(chosenTier.price + 50000)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Escalation preview */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Escalation Preview</div>
              <p className="text-white/50 text-xs mb-4 leading-relaxed">
                You offer <span className="text-white font-medium">{fmtFull(chosenTier.price)}</span>. If another buyer bids higher, your offer automatically escalates by <span className="text-white font-medium">${escIncrement.toLocaleString()}</span> above theirs, up to a max of <span className="text-[#2E86AB] font-medium">{fmtFull(escCap || escCapDefault)}</span>.
              </p>
              <div className="space-y-2">
                {[
                  { scenario: "No competing offer", result: chosenTier.price, note: "You win at your starting price" },
                  { scenario: `Competing bid: ${fmtFull(chosenTier.price - 5000)}`, result: chosenTier.price, note: "Still win at starting price" },
                  { scenario: `Competing bid: ${fmtFull(chosenTier.price + 2000)}`, result: chosenTier.price + 2000 + escIncrement, note: "Auto-escalates above theirs" },
                  { scenario: `Competing bid: ${fmtFull((escCap || escCapDefault) - 3000)}`, result: (escCap || escCapDefault), note: "Escalates to your cap" },
                  { scenario: `Competing bid: ${fmtFull((escCap || escCapDefault) + 5000)}`, result: null, note: "Above your cap — you don't win" },
                ].map(s => (
                  <div key={s.scenario} className={`p-3 rounded-xl border text-xs ${s.result ? "bg-white/[0.02] border-white/5" : "bg-white/[0.01] border-white/5 opacity-50"}`}>
                    <div className="flex justify-between mb-0.5">
                      <span className="text-white/50">{s.scenario}</span>
                      {s.result
                        ? <span className="text-emerald-400 font-semibold">{fmtFull(s.result)}</span>
                        : <span className="text-red-400">No win</span>}
                    </div>
                    <div className="text-white/25">{s.note}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300/80 leading-relaxed">
                Always include proof of funds or pre-approval covering your cap amount. Sellers may counter above cap.
              </div>
            </div>
          </div>
        )}

        {/* ── REPAIRS TAB ── */}
        {activeTab === "repairs" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Inspection Findings</div>
                <div className="space-y-2 mb-4">
                  {repairs.map(r => (
                    <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className={`text-xs font-medium shrink-0 ${SEV_COLOR[r.severity]}`}>{r.severity}</span>
                      <span className="flex-1 text-white/65 text-sm">{r.description}</span>
                      <span className="text-white font-semibold text-sm shrink-0">${r.estimatedCost.toLocaleString()}</span>
                      <button onClick={() => setRepairs(prev => prev.filter(i => i.id !== r.id))}
                        className="text-white/20 hover:text-red-400 transition-colors text-xs shrink-0">✕</button>
                    </div>
                  ))}
                </div>

                {/* Add repair */}
                <div className="border-t border-white/5 pt-4 space-y-2">
                  <div className="text-xs text-white/30 mb-2">Add finding</div>
                  <input type="text" placeholder="Description..." value={newRepairDesc}
                    onChange={e => setNewRepairDesc(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-white/25 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#2E86AB]/40 transition-colors" />
                  <div className="flex gap-2">
                    <input type="number" placeholder="Cost ($)" value={newRepairCost || ""}
                      onChange={e => setNewRepairCost(+e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 text-white placeholder-white/25 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#2E86AB]/40 transition-colors" />
                    <select value={newRepairSev} onChange={e => setNewRepairSev(e.target.value as RepairItem["severity"])}
                      className="bg-white/5 border border-white/10 text-white/70 rounded-lg px-3 py-2 text-sm outline-none">
                      <option value="Minor" className="bg-[#0a0f1e]">Minor</option>
                      <option value="Moderate" className="bg-[#0a0f1e]">Moderate</option>
                      <option value="Major" className="bg-[#0a0f1e]">Major</option>
                    </select>
                    <button onClick={addRepair}
                      className="bg-[#2E86AB] hover:bg-[#247496] text-white px-3 py-2 rounded-lg text-sm transition-colors">
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Analysis */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">AS-IS vs. Seller Credit Analysis</div>
                <div className="text-3xl font-bold text-white mb-1">${repairAnalysis.totalCost.toLocaleString()}</div>
                <div className="text-white/35 text-xs mb-5">Total estimated repair cost</div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Credit scenario */}
                  <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/25 rounded-xl p-4">
                    <div className="text-[#2E86AB] text-xs font-medium uppercase tracking-wide mb-2">Seller Credit</div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between"><span className="text-white/50">Offer Price</span><span className="text-white">{fmtFull(repairAnalysis.creditScenario.offerPrice)}</span></div>
                      <div className="flex justify-between"><span className="text-white/50">Credit Requested</span><span className="text-emerald-400">−${repairAnalysis.totalCost.toLocaleString()}</span></div>
                      <div className="flex justify-between border-t border-white/10 pt-1.5 font-semibold"><span className="text-white/70">Net Cost</span><span className="text-white">{fmtFull(repairAnalysis.creditScenario.netCost)}</span></div>
                    </div>
                  </div>
                  {/* AS-IS scenario */}
                  <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-4">
                    <div className="text-amber-400 text-xs font-medium uppercase tracking-wide mb-2">Buy AS-IS</div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between"><span className="text-white/50">Reduced Offer</span><span className="text-white">{fmtFull(repairAnalysis.asisScenario.offerPrice)}</span></div>
                      <div className="flex justify-between"><span className="text-white/50">You Handle Repairs</span><span className="text-amber-400">+${repairAnalysis.totalCost.toLocaleString()}</span></div>
                      <div className="flex justify-between border-t border-white/10 pt-1.5 font-semibold"><span className="text-white/70">Net Cost</span><span className="text-white">{fmtFull(repairAnalysis.asisScenario.netCost)}</span></div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-white/[0.03] border border-white/8 rounded-xl text-xs text-white/60 leading-relaxed">
                  ✦ {repairAnalysis.recommendation}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── CONTINGENCIES TAB ── */}
        {activeTab === "contingencies" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Contingency Recommendations</div>
              {analysis.contingencies.map(c => (
                <div key={c.name}
                  className={`p-4 rounded-xl border transition-all ${
                    contingencyState[c.name] ? "bg-white/[0.03] border-white/10" : "bg-white/[0.01] border-white/5 opacity-60"
                  }`}>
                  <div className="flex items-start gap-3">
                    <button onClick={() => setContingencies(prev => ({ ...prev, [c.name]: !contingencyState[c.name] }))}
                      className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 transition-all flex items-center justify-center ${
                        contingencyState[c.name] ? "border-[#2E86AB] bg-[#2E86AB]" : "border-white/20"
                      }`}>
                      {contingencyState[c.name] && <span className="text-white text-[10px]">✓</span>}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-white font-medium text-sm">{c.name}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${
                          c.risk === "High" ? "text-red-400 border-red-500/30 bg-red-500/10" :
                          c.risk === "Medium" ? "text-amber-400 border-amber-500/30 bg-amber-500/10" :
                          "text-white/40 border-white/10 bg-white/5"
                        }`}>{c.risk} Risk if Waived</span>
                        {c.recommended && <span className="text-[10px] text-[#2E86AB]">Recommended</span>}
                      </div>
                      <p className="text-white/45 text-xs leading-relaxed">{c.reason}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Your Offer Contingencies</div>
                <div className="space-y-2 mb-4">
                  {Object.entries(contingencyState).filter(([, v]) => v).map(([name]) => (
                    <div key={name} className="flex items-center gap-2 text-sm">
                      <span className="text-emerald-400 text-xs">✓</span>
                      <span className="text-white/70">{name}</span>
                    </div>
                  ))}
                  {Object.entries(contingencyState).filter(([, v]) => !v).map(([name]) => (
                    <div key={name} className="flex items-center gap-2 text-sm opacity-40">
                      <span className="text-red-400 text-xs">✕</span>
                      <span className="text-white/50">{name} (waived)</span>
                    </div>
                  ))}
                </div>
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-300/80 leading-relaxed">
                  Waiving contingencies strengthens your offer but increases risk. Only waive contingencies you've discussed with your agent.
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Market Context</div>
                <div className="text-sm text-white/60 leading-relaxed">{analysis.marketTempoDesc}</div>
                <div className="mt-3 text-xs text-white/35 leading-relaxed">
                  {analysis.marketTempo === "Hot"
                    ? "In hot markets, sellers often choose clean offers with fewer contingencies. Consider which ones are truly non-negotiable."
                    : "In balanced or cool markets, contingencies are expected — don't feel pressure to waive them."}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between py-2 border-b border-white/[0.04] last:border-0">
      <span className="text-white/50">{label}</span>
      <span className={highlight ? "text-[#2E86AB] font-bold" : "text-white/80"}>{value}</span>
    </div>
  );
}
