"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateSTRReport, STRRegStatus } from "@/lib/str";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const REG_STYLE: Record<STRRegStatus, string> = {
  Permitted: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "License Required": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Restricted: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  Prohibited: "text-red-400 border-red-500/30 bg-red-500/10",
  "Pending Legislation": "text-purple-400 border-purple-500/30 bg-purple-500/10",
};

const RISK_STYLE: Record<string, string> = {
  Low: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  Medium: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  High: "text-orange-400 bg-orange-500/10 border-orange-500/30",
  "Very High": "text-red-400 bg-red-500/10 border-red-500/30",
};

const SEASON_BADGE: Record<string, string> = {
  Peak: "bg-red-500/20 text-red-400",
  High: "bg-orange-500/20 text-orange-400",
  Shoulder: "bg-yellow-500/20 text-yellow-400",
  Low: "bg-white/10 text-white/50",
};

export default function STRDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"revenue" | "platforms" | "comps" | "regulation" | "ltr">("revenue");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏠</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/str" className="text-[#2E86AB] hover:underline">← Back to STR</Link>
        </div>
      </div>
    );
  }

  const report = generateSTRReport(property);
  const totalSetup = report.setupCosts.reduce((s, c) => s + c.cost, 0);

  const tabs = [
    { id: "revenue", label: "Revenue Model" },
    { id: "platforms", label: "Platform Comparison" },
    { id: "comps", label: "Market Comps" },
    { id: "regulation", label: "Regulations" },
    { id: "ltr", label: "STR vs LTR" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/str" className="text-white/40 text-sm hover:text-white/70 transition-colors">← STR Engine</Link>
          <div className="ml-auto">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${REG_STYLE[report.regulation.status]}`}>
              {report.regulation.status}
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-48 rounded-xl shrink-0 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative z-10 text-white font-bold text-xl">{fmtK(report.annualGrossRevenue)}<span className="text-white/50 font-normal text-sm">/yr</span></div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · {property.sqft.toLocaleString()} sqft</p>

              {/* Season strip */}
              <div className="mb-2">
                <div className="flex justify-between text-[10px] text-white/30 mb-1.5">
                  <span>Seasonal Revenue Calendar</span>
                  <span>{report.blendedOccupancy}% blended occupancy · ${report.baseADR} ADR</span>
                </div>
                <div className="flex gap-0.5 rounded-lg overflow-hidden h-3">
                  {report.seasons.map(s => (
                    <div key={s.name} style={{ width: `${(s.months.length / 12) * 100}%`, backgroundColor: s.color }}
                      title={`${s.name}: ${s.months.join(", ")} — ${s.occupancy}% occ · $${s.adr}/night`} />
                  ))}
                </div>
                <div className="flex gap-3 mt-1.5">
                  {report.seasons.map(s => (
                    <div key={s.name} className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      <span className="text-[10px] text-white/40">{s.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              {[
                { label: "Gross Revenue", value: fmtK(report.annualGrossRevenue), color: "text-white" },
                { label: "NOI", value: fmtK(report.noi), color: report.noi > 0 ? "text-emerald-400" : "text-red-400" },
                { label: "Cap Rate", value: `${report.capRate}%`, color: report.capRate >= 5 ? "text-emerald-400" : report.capRate >= 3 ? "text-amber-400" : "text-red-400" },
                { label: "Cash-on-Cash", value: `${report.cashOnCash}%`, color: report.cashOnCash >= 5 ? "text-emerald-400" : report.cashOnCash >= 0 ? "text-amber-400" : "text-red-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-white/35 text-[10px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Insights + risk flags */}
          {report.aiInsights.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {report.aiInsights.map((s, i) => (
                <span key={i} className="text-xs text-[#2E86AB]/80 border border-[#2E86AB]/20 bg-[#2E86AB]/5 px-3 py-1.5 rounded-full">{s}</span>
              ))}
            </div>
          )}
          {report.riskFlags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {report.riskFlags.map((f, i) => (
                <span key={i} className="text-xs text-red-400/80 border border-red-500/20 bg-red-500/5 px-3 py-1.5 rounded-full">⚠ {f}</span>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 flex-wrap border-b border-white/5">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all border-b-2 ${
                activeTab === tab.id ? "text-[#2E86AB] border-[#2E86AB]" : "text-white/40 border-transparent hover:text-white/70"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── REVENUE MODEL ── */}
        {activeTab === "revenue" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">

              {/* Seasons */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Seasonal Revenue Breakdown</div>
                </div>
                {report.seasons.map(s => {
                  const nights = Math.round(s.months.length * 30.4 * s.occupancy / 100);
                  const rev = nights * s.adr;
                  const pct = Math.round((rev / report.annualGrossRevenue) * 100);
                  return (
                    <div key={s.name} className="px-5 py-4 border-b border-white/[0.03] last:border-0">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                          <div>
                            <span className={`text-xs px-2 py-0.5 rounded-full mr-2 font-medium ${SEASON_BADGE[s.name]}`}>{s.name}</span>
                            <span className="text-white/50 text-xs">{s.months.join(" · ")}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-white font-semibold text-sm">{fmt(rev)}</div>
                          <div className="text-white/30 text-[10px]">{pct}% of annual</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-xs mb-2">
                        <div><span className="text-white/35">ADR: </span><span className="text-white">${s.adr}</span></div>
                        <div><span className="text-white/35">Occupancy: </span><span className={s.occupancy >= 70 ? "text-emerald-400" : s.occupancy >= 50 ? "text-amber-400" : "text-red-400"}>{s.occupancy}%</span></div>
                        <div><span className="text-white/35">Est. nights: </span><span className="text-white">{nights}</span></div>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: s.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Expense breakdown */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Annual Operating Expenses</div>
                </div>
                {report.expenses.map(e => (
                  <div key={e.category} className="flex justify-between items-center px-5 py-2.5 border-b border-white/[0.03] last:border-0 group hover:bg-white/[0.02]">
                    <div>
                      <span className="text-white/70 text-sm">{e.category}</span>
                      <div className="text-white/25 text-[10px] mt-0.5 group-hover:text-white/40 transition-colors">{e.notes}</div>
                    </div>
                    <span className="text-red-400/80 text-sm font-medium">−{fmt(e.annual)}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center px-5 py-3 bg-white/[0.02] border-t border-white/8">
                  <span className="text-white font-medium">Total Expenses</span>
                  <span className="text-red-400 font-bold">−{fmt(report.totalExpenses)}</span>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* P&L summary */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">P&L Summary</div>
                {[
                  { label: "Gross Revenue", value: fmt(report.annualGrossRevenue), color: "text-white" },
                  { label: "Platform Fees (~3%)", value: `−${fmt(report.annualGrossRevenue - report.annualNetRevenue)}`, color: "text-red-400/70" },
                  { label: "Net Revenue", value: fmt(report.annualNetRevenue), color: "text-white" },
                  { label: "Total Expenses", value: `−${fmt(report.totalExpenses)}`, color: "text-red-400" },
                  { label: "NOI", value: fmt(report.noi), color: report.noi > 0 ? "text-emerald-400 font-bold" : "text-red-400 font-bold" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between py-2 border-b border-white/[0.04] last:border-0 text-sm">
                    <span className="text-white/50">{r.label}</span>
                    <span className={r.color}>{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Setup costs */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Setup Costs</div>
                {report.setupCosts.map(s => (
                  <div key={s.item} className="flex justify-between py-1.5 border-b border-white/[0.04] last:border-0 text-xs">
                    <span className="text-white/50">{s.item}</span>
                    <span className="text-white">{fmt(s.cost)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 text-sm font-semibold">
                  <span className="text-white/70">Total Setup</span>
                  <span className="text-[#2E86AB]">{fmt(totalSetup)}</span>
                </div>
                <div className="mt-2 text-[10px] text-white/25 leading-relaxed">Setup costs are one-time and typically recovered within {Math.ceil(totalSetup / (report.noi / 12))} months of operation.</div>
              </div>

              {/* GRM-style metric */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Quick Metrics</div>
                {[
                  { label: "Price / Annual Revenue", value: `${(property.price / report.annualGrossRevenue).toFixed(1)}x` },
                  { label: "Revenue per Sqft", value: `$${Math.round(report.annualGrossRevenue / property.sqft)}` },
                  { label: "Revenue per Bedroom", value: `${fmtK(report.annualGrossRevenue / property.beds)}` },
                  { label: "Hotel Tax Rate", value: `${report.regulation.hotelTaxRate}%` },
                  { label: "Break-even Occupancy", value: `${report.vsLTR.breakEvenOccupancy}%` },
                ].map(m => (
                  <div key={m.label} className="flex justify-between py-2 border-b border-white/[0.04] last:border-0 text-xs">
                    <span className="text-white/50">{m.label}</span>
                    <span className="text-white font-medium">{m.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── PLATFORMS ── */}
        {activeTab === "platforms" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {report.platforms.map(pl => (
                <div key={pl.platform} className="bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-2xl p-5 transition-all">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-white font-bold text-lg">{pl.platform}</h3>
                      <div className="text-white/40 text-xs mt-0.5">{pl.fees}% host fee · {pl.occupancy}% est. occupancy</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-emerald-400">{fmtK(pl.netRevenue)}</div>
                      <div className="text-white/30 text-[10px]">net/yr after fees</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                    {[
                      { label: "Gross Revenue", value: fmtK(pl.annualRevenue), color: "text-white" },
                      { label: "Platform Fees", value: `−${fmtK(pl.annualRevenue - pl.netRevenue)}`, color: "text-red-400/70" },
                      { label: "ADR", value: `$${pl.adr}`, color: "text-[#2E86AB]" },
                    ].map(s => (
                      <div key={s.label} className="bg-white/[0.03] rounded-lg p-2.5">
                        <div className={`font-semibold text-sm ${s.color}`}>{s.value}</div>
                        <div className="text-white/30 text-[10px] mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-white/30 mb-2">Pros</div>
                      {pl.pros.map(pro => (
                        <div key={pro} className="flex items-start gap-1.5 text-emerald-400/70 mb-1.5">
                          <span className="shrink-0 mt-0.5">✓</span><span>{pro}</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="text-white/30 mb-2">Cons</div>
                      {pl.cons.map(con => (
                        <div key={con} className="flex items-start gap-1.5 text-red-400/60 mb-1.5">
                          <span className="shrink-0 mt-0.5">✕</span><span>{con}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
              <span className="text-[#2E86AB] font-medium">Multi-platform strategy: </span>
              Listing on Airbnb + VRBO simultaneously typically increases annual revenue by 25–40% with minimal management overhead. Use a Property Management System (PMS) like Hostfully, Guesty, or Lodgify to sync calendars and avoid double-bookings. Add Direct booking through your own website (use Lodgify or Hospitable) to capture repeat guests at zero platform fee.
            </div>
          </div>
        )}

        {/* ── COMPS ── */}
        {activeTab === "comps" && (
          <div className="space-y-5">
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="flex justify-between items-center">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Nearby STR Comparables</div>
                  <div className="text-xs text-white/30">Airbnb/VRBO listings within 3 miles · last 12 months</div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Property", "Beds", "Distance", "ADR", "Occupancy", "Annual Rev", "Rating", "Reviews", "Superhost"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.comparables.map((c, i) => (
                      <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-white/80 font-medium text-sm">{c.nickname}</td>
                        <td className="px-4 py-3 text-white/50 text-xs">{c.bedrooms}bd</td>
                        <td className="px-4 py-3 text-white/50 text-xs">{c.distance}</td>
                        <td className="px-4 py-3 text-[#2E86AB] font-medium text-xs">${c.adr}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${c.occupancy >= 70 ? "text-emerald-400" : c.occupancy >= 55 ? "text-amber-400" : "text-red-400"}`}>{c.occupancy}%</span>
                        </td>
                        <td className="px-4 py-3 text-white text-xs font-medium">{fmtK(c.annualRevenue)}</td>
                        <td className="px-4 py-3 text-amber-400 text-xs">★ {c.rating}</td>
                        <td className="px-4 py-3 text-white/40 text-xs">{c.reviews}</td>
                        <td className="px-4 py-3">
                          {c.superhost ? <span className="text-[10px] text-amber-400 border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 rounded-full">Superhost</span> : <span className="text-white/25 text-xs">—</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Market averages */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(() => {
                const comps = report.comparables;
                const avgADR = Math.round(comps.reduce((s, c) => s + c.adr, 0) / comps.length);
                const avgOcc = Math.round(comps.reduce((s, c) => s + c.occupancy, 0) / comps.length);
                const avgRev = Math.round(comps.reduce((s, c) => s + c.annualRevenue, 0) / comps.length);
                const avgRating = (comps.reduce((s, c) => s + c.rating, 0) / comps.length).toFixed(1);
                return [
                  { label: "Market Avg ADR", value: `$${avgADR}`, yours: `$${report.baseADR}`, better: report.baseADR >= avgADR },
                  { label: "Market Avg Occupancy", value: `${avgOcc}%`, yours: `${report.blendedOccupancy}%`, better: report.blendedOccupancy >= avgOcc },
                  { label: "Market Avg Revenue", value: fmtK(avgRev), yours: fmtK(report.annualGrossRevenue), better: report.annualGrossRevenue >= avgRev },
                  { label: "Market Avg Rating", value: `★ ${avgRating}`, yours: "Target 4.8+", better: true },
                ].map(m => (
                  <div key={m.label} className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                    <div className="text-xs text-white/30 mb-2">{m.label}</div>
                    <div className="text-xl font-bold text-white mb-1">{m.value}</div>
                    <div className={`text-xs ${m.better ? "text-emerald-400" : "text-amber-400"}`}>
                      Your est: {m.yours} {m.better ? "↑" : "↓"}
                    </div>
                  </div>
                ));
              })()}
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 text-xs text-white/50 leading-relaxed">
              <span className="text-white/70 font-medium">Pricing tip: </span>
              New listings need a "launch discount" of 10–20% below market ADR for the first 30 days to generate initial reviews. After 10+ reviews with 4.7+ rating, gradually raise to market rate. Superhost status (requires 4.8+ rating, 10 trips/yr, {`<`}1% cancellation rate) boosts visibility by ~20%.
            </div>
          </div>
        )}

        {/* ── REGULATION ── */}
        {activeTab === "regulation" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {/* Status card */}
              <div className={`p-6 rounded-2xl border ${REG_STYLE[report.regulation.status]}`}>
                <div className="text-xs uppercase tracking-widest mb-3 opacity-60">Regulatory Status</div>
                <div className="text-4xl font-bold mb-3">{report.regulation.status}</div>
                <p className="text-sm opacity-80 leading-relaxed">{report.regulation.notes}</p>
              </div>

              {/* Risk level */}
              <div className={`p-6 rounded-2xl border ${RISK_STYLE[report.regulation.riskLevel]}`}>
                <div className="text-xs uppercase tracking-widest mb-3 opacity-60">Regulatory Risk</div>
                <div className="text-4xl font-bold mb-3">{report.regulation.riskLevel}</div>
                <div className="text-sm opacity-80">
                  {report.regulation.riskLevel === "Low" && "Investor-friendly environment. Permits are straightforward and regulations are stable."}
                  {report.regulation.riskLevel === "Medium" && "Moderate oversight. Permits required, some restrictions. Monitor for local ordinance changes."}
                  {report.regulation.riskLevel === "High" && "Significant restrictions. Owner-occupancy or day caps may apply. Consult a local attorney."}
                  {report.regulation.riskLevel === "Very High" && "Very restrictive environment. Significant legal and financial risk. STR may not be viable."}
                </div>
              </div>
            </div>

            {/* Reg details table */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Regulatory Requirements — {report.regulation.city}, {report.regulation.state}</div>
              </div>
              {[
                { label: "STR Permit Required", value: report.regulation.permitRequired ? "Yes" : "No", good: !report.regulation.permitRequired },
                { label: "Permit Cost", value: report.regulation.permitCost > 0 ? fmt(report.regulation.permitCost) : "N/A", good: true },
                { label: "Max Rental Days / Year", value: report.regulation.maxDaysPerYear ? `${report.regulation.maxDaysPerYear} days` : "Unlimited", good: report.regulation.maxDaysPerYear === null },
                { label: "Owner Occupancy Required", value: report.regulation.ownerOccupancyRequired ? "Yes — must be primary residence" : "No", good: !report.regulation.ownerOccupancyRequired },
                { label: "Hotel / Occupancy Tax", value: `${report.regulation.hotelTaxRate}% (collected from guests)`, good: true },
                { label: "Safety Inspection Required", value: report.regulation.inspectionRequired ? "Yes" : "No", good: !report.regulation.inspectionRequired },
              ].map(r => (
                <div key={r.label} className="flex justify-between items-center px-5 py-3.5 border-b border-white/[0.03] last:border-0">
                  <span className="text-white/60 text-sm">{r.label}</span>
                  <span className={`text-sm font-medium ${r.good ? "text-emerald-400" : "text-amber-400"}`}>{r.value}</span>
                </div>
              ))}
            </div>

            {/* Compliance checklist */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Pre-Launch Compliance Checklist</div>
              {[
                { task: "Obtain STR permit / business license from city", required: report.regulation.permitRequired },
                { task: "Register with state tax authority for hotel/occupancy tax", required: true },
                { task: "Verify HOA CC&Rs permit short-term rentals", required: (property.neighborhood.hoaFee ?? 0) > 0 },
                { task: "Purchase STR-specific insurance (not standard homeowners)", required: true },
                { task: "Pass required safety inspection", required: report.regulation.inspectionRequired },
                { task: "Install smoke/CO detectors, fire extinguisher (Airbnb requirement)", required: true },
                { task: "Confirm zoning allows STR use in residential zone", required: true },
                { task: "Set up occupancy tax collection through Airbnb (auto in most markets)", required: true },
              ].filter(t => t.required).map((t, i) => (
                <div key={i} className="flex items-start gap-3 py-2 border-b border-white/[0.03] last:border-0">
                  <div className="w-4 h-4 rounded border border-white/20 shrink-0 mt-0.5 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-sm bg-white/10" />
                  </div>
                  <span className="text-white/70 text-sm">{t.task}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── STR vs LTR ── */}
        {activeTab === "ltr" && (
          <div className="space-y-5">
            {/* Recommendation */}
            <div className={`p-5 rounded-2xl border ${report.vsLTR.strPremiumPct >= 20 ? "border-emerald-500/20 bg-emerald-500/5" : report.vsLTR.strPremiumPct >= 0 ? "border-amber-500/20 bg-amber-500/5" : "border-red-500/20 bg-red-500/5"}`}>
              <div className="text-xs text-white/40 uppercase tracking-widest mb-2">LivIn Recommendation</div>
              <p className={`font-semibold ${report.vsLTR.strPremiumPct >= 20 ? "text-emerald-400" : report.vsLTR.strPremiumPct >= 0 ? "text-amber-400" : "text-red-400"}`}>
                {report.vsLTR.recommendation}
              </p>
            </div>

            {/* Side-by-side */}
            <div className="grid md:grid-cols-2 gap-5">
              {[
                {
                  label: "Short-Term Rental (STR)",
                  gross: report.vsLTR.strGrossRevenue,
                  expenses: report.vsLTR.strExpenses,
                  noi: report.vsLTR.strNOI,
                  capRate: report.vsLTR.strCapRate,
                  color: "text-[#2E86AB]",
                  borderColor: "border-[#2E86AB]/20",
                  pros: ["Higher revenue potential", "Flexibility to use property yourself", "Can adjust pricing dynamically", "Tax deductions for furnishings/supplies"],
                  cons: ["Higher management effort", "Vacancy risk and seasonality", "Regulatory uncertainty", "Higher wear, more maintenance"],
                },
                {
                  label: "Long-Term Rental (LTR)",
                  gross: report.vsLTR.ltrGrossRevenue,
                  expenses: report.vsLTR.ltrExpenses,
                  noi: report.vsLTR.ltrNOI,
                  capRate: report.vsLTR.ltrCapRate,
                  color: "text-white",
                  borderColor: "border-white/10",
                  pros: ["Stable, predictable income", "Lower management overhead", "Tenant handles minor maintenance", "No regulatory STR risk"],
                  cons: ["Lower revenue than STR in tourist markets", "Difficult tenant evictions", "Cannot easily access property", "Fixed rent through lease term"],
                },
              ].map(s => (
                <div key={s.label} className={`bg-white/[0.02] border rounded-2xl p-5 ${s.borderColor}`}>
                  <h3 className={`font-bold text-lg mb-4 ${s.color}`}>{s.label}</h3>
                  <div className="space-y-2 mb-4">
                    {[
                      { label: "Gross Revenue", value: fmt(s.gross), color: "text-white" },
                      { label: "Total Expenses", value: `−${fmt(s.expenses)}`, color: "text-red-400/80" },
                      { label: "NOI", value: fmt(s.noi), color: s.noi > 0 ? "text-emerald-400 font-bold" : "text-red-400 font-bold" },
                      { label: "Cap Rate", value: `${s.capRate}%`, color: s.capRate >= 5 ? "text-emerald-400" : "text-amber-400" },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between text-sm">
                        <span className="text-white/50">{r.label}</span>
                        <span className={r.color}>{r.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs border-t border-white/5 pt-4">
                    <div>
                      <div className="text-white/30 mb-2">Advantages</div>
                      {s.pros.map(p => <div key={p} className="flex items-start gap-1.5 text-emerald-400/70 mb-1.5"><span className="shrink-0">✓</span><span>{p}</span></div>)}
                    </div>
                    <div>
                      <div className="text-white/30 mb-2">Disadvantages</div>
                      {s.cons.map(c => <div key={c} className="flex items-start gap-1.5 text-red-400/60 mb-1.5"><span className="shrink-0">✕</span><span>{c}</span></div>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Delta */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">STR Premium Analysis</div>
              <div className="grid grid-cols-3 gap-4 text-center mb-4">
                <div>
                  <div className={`text-3xl font-bold mb-1 ${report.vsLTR.strPremium > 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {report.vsLTR.strPremium > 0 ? "+" : ""}{fmt(report.vsLTR.strPremium)}
                  </div>
                  <div className="text-white/30 text-xs">Annual NOI Premium</div>
                </div>
                <div>
                  <div className={`text-3xl font-bold mb-1 ${report.vsLTR.strPremiumPct >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {report.vsLTR.strPremiumPct > 0 ? "+" : ""}{report.vsLTR.strPremiumPct}%
                  </div>
                  <div className="text-white/30 text-xs">% vs LTR NOI</div>
                </div>
                <div>
                  <div className="text-3xl font-bold mb-1 text-amber-400">{report.vsLTR.breakEvenOccupancy}%</div>
                  <div className="text-white/30 text-xs">Break-even Occupancy</div>
                </div>
              </div>
              <div className="text-xs text-white/30 leading-relaxed border-t border-white/5 pt-4">
                Break-even occupancy is the minimum STR occupancy rate at which STR generates the same NOI as long-term rental. Your projected {report.blendedOccupancy}% blended occupancy is {report.blendedOccupancy > report.vsLTR.breakEvenOccupancy ? `${report.blendedOccupancy - report.vsLTR.breakEvenOccupancy}% above` : `${report.vsLTR.breakEvenOccupancy - report.blendedOccupancy}% below`} break-even.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
