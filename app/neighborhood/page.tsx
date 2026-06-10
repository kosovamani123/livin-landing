"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { NEIGHBORHOODS, searchNeighborhoods, sortNeighborhoods, type Neighborhood } from "@/lib/neighborhoods";
import ScoreGauge from "./components/ScoreGauge";

const SORT_OPTIONS = [
  { id: "opportunity", label: "Opportunity Score" },
  { id: "appreciation", label: "Price Growth" },
  { id: "safety", label: "Safety" },
  { id: "schools", label: "Schools" },
  { id: "yield", label: "Rental Yield" },
  { id: "affordability", label: "Affordability" },
  { id: "trajectory", label: "Trajectory" },
] as const;

type SortKey = typeof SORT_OPTIONS[number]["id"];

const TRAJECTORY_STYLE: Record<string, string> = {
  Rising:   "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  Emerging: "bg-amber-500/15 border-amber-500/30 text-amber-400",
  Stable:   "bg-[#2E86AB]/15 border-[#2E86AB]/30 text-[#2E86AB]",
  Declining:"bg-red-500/15 border-red-500/30 text-red-400",
};

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  return `$${(n / 1000).toFixed(0)}K`;
}

function NeighborhoodCard({ n }: { n: Neighborhood }) {
  const priceTrend = ((n.trends.medianPriceHistory.at(-1)! - n.trends.medianPriceHistory[0]) / n.trends.medianPriceHistory[0] * 100).toFixed(0);

  return (
    <Link href={`/neighborhood/${n.slug}`}
      className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">

      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="text-white font-semibold group-hover:text-[#2E86AB] transition-colors">
              {n.name}
            </h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${TRAJECTORY_STYLE[n.trajectory]}`}>
              {n.trajectory}
            </span>
            {n.opportunityZone && (
              <span className="text-[10px] px-2 py-0.5 rounded-full border bg-amber-500/15 border-amber-500/30 text-amber-400 font-medium">OZ</span>
            )}
            {n.hotMarket && (
              <span className="text-[10px] px-2 py-0.5 rounded-full border bg-red-500/15 border-red-500/30 text-red-400 font-medium">🔥 Hot</span>
            )}
          </div>
          <div className="text-white/40 text-xs">{n.city}, {n.state} · {n.zip}</div>
        </div>
        <ScoreGauge score={n.scores.opportunity} size={64} label="OPP" />
      </div>

      {/* Score bars */}
      <div className="space-y-2 mb-4">
        {[
          { label: "Safety", val: n.scores.safety },
          { label: "Schools", val: n.scores.schools },
          { label: "Walkability", val: n.scores.walkability },
          { label: "Appreciation", val: n.scores.appreciation },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-2">
            <span className="text-white/35 text-[10px] w-20 shrink-0">{s.label}</span>
            <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
              <div className="h-full rounded-full bg-[#2E86AB]" style={{ width: `${s.val}%` }} />
            </div>
            <span className="text-white/50 text-[10px] w-6 text-right">{s.val}</span>
          </div>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-center border-t border-white/5 pt-4 mb-4">
        <div>
          <div className="text-white font-semibold text-sm">{fmt(n.stats.medianPrice)}</div>
          <div className="text-white/30 text-[10px]">Median Price</div>
        </div>
        <div>
          <div className="text-emerald-400 font-semibold text-sm">+{priceTrend}%</div>
          <div className="text-white/30 text-[10px]">6-yr Appreciation</div>
        </div>
        <div>
          <div className="text-white font-semibold text-sm">{n.stats.rentalYield}%</div>
          <div className="text-white/30 text-[10px]">Rental Yield</div>
        </div>
      </div>

      {/* Suitability */}
      <div className="flex gap-2">
        <SuitabilityBadge label="Investor" value={n.investorSuitability} />
        <SuitabilityBadge label="Owner" value={n.ownerSuitability} />
      </div>
    </Link>
  );
}

function SuitabilityBadge({ label, value }: { label: string; value: string }) {
  const color = value === "Excellent" ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10"
    : value === "Good" ? "text-[#2E86AB] border-[#2E86AB]/20 bg-[#2E86AB]/10"
    : "text-white/40 border-white/10 bg-white/5";
  return (
    <div className={`flex-1 text-center py-1.5 rounded-lg border text-[10px] font-medium ${color}`}>
      <span className="text-white/30">{label}: </span>{value}
    </div>
  );
}

export default function NeighborhoodPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("opportunity");
  const [ozOnly, setOzOnly] = useState(false);

  const results = useMemo(() => {
    let list = searchNeighborhoods(search);
    if (ozOnly) list = list.filter(n => n.opportunityZone);
    return sortNeighborhoods(list, sort);
  }, [search, sort, ozOnly]);

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">

      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <div className="flex-1 max-w-md relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">🔍</span>
            <input type="text" placeholder="City, neighborhood, or tag..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/50 text-white placeholder-white/30 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none transition-colors" />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/discover" className="text-white/40 text-sm hover:text-white/70 transition-colors hidden md:block">Discovery</Link>
            <Link href="/financial" className="text-white/40 text-sm hover:text-white/70 transition-colors hidden md:block">Readiness</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 3 · Neighborhood Intelligence</div>
          <h1 className="text-3xl font-bold mb-2">Neighborhood Intelligence</h1>
          <p className="text-white/50">Deep data on every neighborhood — opportunity scores, 7-year trends, school ratings, crime, flood risk, and investor suitability.</p>
        </div>

        {/* Filters + sort */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex flex-wrap gap-1.5">
            {SORT_OPTIONS.map(opt => (
              <button key={opt.id} onClick={() => setSort(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  sort === opt.id
                    ? "bg-[#2E86AB] border-[#2E86AB] text-white"
                    : "bg-white/5 border-white/10 text-white/50 hover:border-white/30"
                }`}>
                {opt.label}
              </button>
            ))}
          </div>
          <button onClick={() => setOzOnly(v => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
              ozOnly ? "bg-amber-500/20 border-amber-500/40 text-amber-400" : "bg-white/5 border-white/10 text-white/50 hover:border-white/30"
            }`}>
            🏗️ Opportunity Zones Only
          </button>
          <span className="text-white/30 text-xs ml-auto">{results.length} neighborhoods</span>
        </div>

        {/* Grid */}
        {results.length === 0 ? (
          <div className="text-center py-24 text-white/30">
            <div className="text-4xl mb-4">🏘️</div>
            <p className="text-lg font-medium text-white/50 mb-2">No neighborhoods found</p>
            <p className="text-sm">Try a different city or clear your search</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {results.map(n => <NeighborhoodCard key={n.slug} n={n} />)}
          </div>
        )}
      </div>
    </div>
  );
}
