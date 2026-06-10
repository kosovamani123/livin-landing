"use client";

import { use } from "react";
import Link from "next/link";
import { getNeighborhood, NEIGHBORHOODS } from "@/lib/neighborhoods";
import ScoreGauge from "../components/ScoreGauge";
import Sparkline from "../components/Sparkline";

const TRAJECTORY_STYLE: Record<string, string> = {
  Rising:   "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  Emerging: "bg-amber-500/15 border-amber-500/30 text-amber-400",
  Stable:   "bg-[#2E86AB]/15 border-[#2E86AB]/30 text-[#2E86AB]",
  Declining:"bg-red-500/15 border-red-500/30 text-red-400",
};

const SUITABILITY_COLOR: Record<string, string> = {
  Excellent: "text-emerald-400", Good: "text-[#2E86AB]",
  Fair: "text-amber-400", Poor: "text-red-400",
};

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  return `$${(n / 1000).toFixed(0)}K`;
}

function ScoreRow({ label, value, max = 100, desc }: { label: string; value: number; max?: number; desc?: string }) {
  const pct = (value / max) * 100;
  const color = pct >= 75 ? "#10b981" : pct >= 50 ? "#2E86AB" : pct >= 30 ? "#f59e0b" : "#f97316";
  return (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
      <div className="w-32 shrink-0">
        <div className="text-white/70 text-sm">{label}</div>
        {desc && <div className="text-white/30 text-[10px]">{desc}</div>}
      </div>
      <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="w-10 text-right font-bold text-sm" style={{ color }}>{value}</div>
    </div>
  );
}

export default function NeighborhoodDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const n = getNeighborhood(slug);

  if (!n) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏘️</div>
          <h1 className="text-2xl font-bold mb-2">Neighborhood not found</h1>
          <Link href="/neighborhood" className="text-[#2E86AB] hover:underline">← Browse all neighborhoods</Link>
        </div>
      </div>
    );
  }

  const priceTrend6yr = ((n.trends.medianPriceHistory.at(-1)! - n.trends.medianPriceHistory[0]) / n.trends.medianPriceHistory[0] * 100).toFixed(1);
  const priceTrend1yr = ((n.trends.medianPriceHistory.at(-1)! - n.trends.medianPriceHistory.at(-2)!) / n.trends.medianPriceHistory.at(-2)! * 100).toFixed(1);
  const crimeImprovement = ((n.trends.crimeIndexHistory[0] - n.trends.crimeIndexHistory.at(-1)!) / n.trends.crimeIndexHistory[0] * 100).toFixed(0);

  const comparableNeighborhoods = NEIGHBORHOODS.filter(nb => n.comparables.includes(nb.slug)).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">

      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <div className="flex items-center gap-3 text-sm text-white/40">
            <Link href="/neighborhood" className="hover:text-white/70 transition-colors">← All Neighborhoods</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* HERO */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-7">
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${TRAJECTORY_STYLE[n.trajectory]}`}>
                  {n.trajectory}
                </span>
                {n.opportunityZone && (
                  <span className="text-xs px-2.5 py-1 rounded-full border bg-amber-500/15 border-amber-500/30 text-amber-400 font-medium">
                    ★ Opportunity Zone
                  </span>
                )}
                {n.hotMarket && (
                  <span className="text-xs px-2.5 py-1 rounded-full border bg-red-500/15 border-red-500/30 text-red-400 font-medium">
                    🔥 Hot Market
                  </span>
                )}
              </div>
              <h1 className="text-4xl font-bold mb-1">{n.name}</h1>
              <p className="text-white/50 mb-4">{n.city}, {n.state} · ZIP {n.zip}</p>
              <p className="text-white/65 leading-relaxed max-w-xl">{n.description}</p>

              <div className="flex gap-4 mt-6 flex-wrap">
                <div>
                  <div className="text-2xl font-bold text-white">{fmt(n.stats.medianPrice)}</div>
                  <div className="text-white/35 text-xs">Median Price</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-emerald-400">+{priceTrend6yr}%</div>
                  <div className="text-white/35 text-xs">6-Year Appreciation</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{n.stats.rentalYield}%</div>
                  <div className="text-white/35 text-xs">Rental Yield</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{n.stats.avgDaysOnMarket}d</div>
                  <div className="text-white/35 text-xs">Avg Days on Market</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <ScoreGauge score={n.scores.opportunity} size={160} label="Opportunity Score" />
              <div className="text-white/30 text-xs text-center max-w-[130px] leading-relaxed">
                LivIn.com proprietary index across 8 dimensions
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">

          {/* Dimension Scores */}
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Intelligence Scores</div>
            <ScoreRow label="Opportunity" value={n.scores.opportunity} desc="Proprietary composite index" />
            <ScoreRow label="Safety" value={n.scores.safety} desc={n.details.crimeVsCity} />
            <ScoreRow label="Schools" value={n.scores.schools} desc={n.details.schoolDistrict} />
            <ScoreRow label="Walkability" value={n.scores.walkability} />
            <ScoreRow label="Transit" value={n.scores.transit} />
            <ScoreRow label="Flood Safety" value={n.scores.floodRisk} desc={n.details.floodZone} />
            <ScoreRow label="Appreciation" value={n.scores.appreciation} desc={`+${priceTrend1yr}% last 12 months`} />
            <ScoreRow label="Affordability" value={n.scores.affordability} />
          </div>

          {/* Key stats */}
          <div className="space-y-4">
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Market Stats</div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Price / sqft", value: `$${n.stats.pricePerSqft}` },
                  { label: "List-to-Sale", value: `${n.stats.listToSaleRatio}%` },
                  { label: "Owner-Occupied", value: `${n.stats.ownerOccupied}%` },
                  { label: "Median Income", value: fmt(n.stats.medianIncome) },
                  { label: "Median Age", value: `${n.stats.medianAge} yrs` },
                  { label: "Population", value: n.stats.population.toLocaleString() },
                  { label: "Pop. Growth (5yr)", value: `+${n.stats.populationGrowth}%` },
                  { label: "Permit Activity", value: n.details.permitActivity },
                ].map(s => (
                  <div key={s.label} className="bg-white/[0.02] rounded-lg p-3 border border-white/5">
                    <div className="text-white font-semibold text-sm">{s.value}</div>
                    <div className="text-white/35 text-[10px]">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Suitability */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Suitability</div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "For Investors", value: n.investorSuitability },
                  { label: "For Owner-Occupants", value: n.ownerSuitability },
                ].map(s => (
                  <div key={s.label} className="bg-white/[0.02] rounded-xl p-4 border border-white/5 text-center">
                    <div className={`text-xl font-bold ${SUITABILITY_COLOR[s.value]}`}>{s.value}</div>
                    <div className="text-white/35 text-xs mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Trend Charts */}
        <div className="grid md:grid-cols-3 gap-5">
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Median Price Trend</div>
            <div className="text-xl font-bold text-white mb-3">{fmt(n.trends.medianPriceHistory.at(-1)!)}</div>
            <Sparkline data={n.trends.medianPriceHistory} color="#2E86AB" labels={[n.trends.years[0], n.trends.years.at(-1)!]} showDots />
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Crime Index Trend</div>
            <div className="text-xl font-bold text-white mb-1">
              {+crimeImprovement > 0
                ? <span className="text-emerald-400">{crimeImprovement}% Safer</span>
                : <span className="text-red-400">+{Math.abs(+crimeImprovement)}% Higher</span>}
            </div>
            <div className="text-white/30 text-xs mb-3">vs. 6 years ago (lower = safer)</div>
            <Sparkline
              data={n.trends.crimeIndexHistory}
              color={+crimeImprovement > 0 ? "#10b981" : "#f97316"}
              labels={[n.trends.years[0], n.trends.years.at(-1)!]}
              showDots
            />
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-1">School Rating Trend</div>
            <div className="text-xl font-bold text-white mb-1">
              {n.trends.schoolRatingHistory.at(-1)!.toFixed(1)}<span className="text-white/30 text-sm font-normal">/10</span>
            </div>
            <div className="text-white/30 text-xs mb-3">{n.details.schoolDistrict}</div>
            <Sparkline data={n.trends.schoolRatingHistory} color="#a78bfa" labels={[n.trends.years[0], n.trends.years.at(-1)!]} showDots />
          </div>
        </div>

        {/* Detail panels */}
        <div className="grid md:grid-cols-2 gap-5">

          {/* Schools */}
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-4">🏫 Top Schools</div>
            <div className="space-y-2">
              {n.details.topSchools.map(s => (
                <div key={s} className="flex items-center gap-2 text-sm">
                  <span className="text-emerald-400 text-xs">✓</span>
                  <span className="text-white/70">{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transit + walkability */}
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-4">🚶 Walk & Transit</div>
            <div className="space-y-2 mb-4">
              {n.details.walkHighlights.map(w => (
                <div key={w} className="flex items-center gap-2 text-sm">
                  <span className="text-[#2E86AB] text-xs">→</span>
                  <span className="text-white/70">{w}</span>
                </div>
              ))}
            </div>
            {n.details.transitLines.length > 0 && (
              <>
                <div className="text-xs text-white/30 uppercase tracking-widest mb-2">Transit Lines</div>
                <div className="flex flex-wrap gap-1.5">
                  {n.details.transitLines.map(t => (
                    <span key={t} className="bg-white/5 border border-white/10 text-white/50 text-xs px-2.5 py-1 rounded-full">
                      {t}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Risk flags */}
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-4">🌊 Risk Intelligence</div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-white/50">Flood Zone</span>
                <span className={n.details.floodZone.includes("AE") ? "text-amber-400" : "text-emerald-400"}>
                  {n.details.floodZone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">HOA Density</span>
                <span className="text-white/70">{n.details.hoaDensity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Permit Activity</span>
                <span className={n.details.permitActivity === "High" ? "text-emerald-400" : "text-white/70"}>
                  {n.details.permitActivity}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Crime vs. City Avg</span>
                <span className={n.details.crimeVsCity.includes("below") ? "text-emerald-400" : "text-amber-400"}>
                  {n.details.crimeVsCity}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
            <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Tags</div>
            <div className="flex flex-wrap gap-2">
              {n.tags.map(t => (
                <span key={t} className="bg-white/5 border border-white/10 text-white/60 text-xs px-3 py-1.5 rounded-full">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Comparables */}
        {comparableNeighborhoods.length > 0 && (
          <div>
            <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Similar Neighborhoods</div>
            <div className="grid md:grid-cols-3 gap-4">
              {comparableNeighborhoods.map(c => (
                <Link key={c.slug} href={`/neighborhood/${c.slug}`}
                  className="bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-xl p-4 transition-all flex items-center justify-between gap-4">
                  <div>
                    <div className="text-white font-medium text-sm">{c.name}</div>
                    <div className="text-white/35 text-xs">{c.city}, {c.state}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[#2E86AB] font-bold">{c.scores.opportunity}</div>
                    <div className="text-white/25 text-[10px]">OPP</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-white font-semibold mb-1">Find homes in {n.name}</div>
            <div className="text-white/50 text-sm">See properties in this neighborhood with AI match scores.</div>
          </div>
          <Link href={`/discover?search=${encodeURIComponent(n.name)}`}
            className="shrink-0 bg-[#2E86AB] hover:bg-[#247496] text-white font-semibold px-6 py-3 rounded-xl transition-all whitespace-nowrap">
            Browse Properties →
          </Link>
        </div>

      </div>
    </div>
  );
}
