"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateTaxReport, OwnershipType } from "@/lib/tax";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const OWNERSHIP_STYLE: Record<OwnershipType, string> = {
  "Primary Residence": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  "Investment": "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "Second Home": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "Short-Term Rental": "text-purple-400 border-purple-500/30 bg-purple-500/10",
};

const CAT_COLOR: Record<string, string> = {
  Mortgage: "#2E86AB",
  "Property Tax": "#f97316",
  Depreciation: "#10b981",
  "Operating Expense": "#a855f7",
  "Capital Improvement": "#eab308",
  "Home Office": "#ec4899",
  Special: "#6366f1",
};

export default function TaxDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"deductions" | "propertytax" | "capgains" | "wealth" | "exchange">("deductions");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">💰</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/tax" className="text-[#2E86AB] hover:underline">← Back to Wealth & Tax</Link>
        </div>
      </div>
    );
  }

  const report = generateTaxReport(property);

  const tabs = [
    { id: "deductions", label: "Tax Deductions" },
    { id: "propertytax", label: "Property Tax" },
    { id: "capgains", label: "Capital Gains" },
    { id: "wealth", label: "Wealth Projection" },
    { id: "exchange", label: "1031 & Exchanges" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/tax" className="text-white/40 text-sm hover:text-white/70 transition-colors">← Wealth & Tax</Link>
          <div className="ml-auto">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${OWNERSHIP_STYLE[report.ownershipType]}`}>
              {report.ownershipType}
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
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="relative z-10">
                <div className="text-white font-bold text-xl">{fmt(report.estimatedAnnualTaxSavings)}</div>
                <div className="text-white/40 text-xs">est. annual tax savings</div>
              </div>
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · {property.sqft.toLocaleString()} sqft · Built {property.yearBuilt}</p>

              {/* Key actions */}
              <div className="text-xs text-white/30 mb-2">Priority Tax Actions</div>
              <div className="space-y-1.5">
                {report.keyActions.slice(0, 3).map((action, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <div className="w-4 h-4 rounded-full bg-[#2E86AB]/20 text-[#2E86AB] flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-bold">{i + 1}</div>
                    <span className="text-white/60">{action}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              {[
                { label: "Total Deductions", value: fmt(report.totalAnnualDeductions), color: "text-emerald-400" },
                { label: "Property Tax", value: fmt(report.propertyTax.netAnnualTax), color: "text-amber-400" },
                { label: "Depreciation/yr", value: fmt(report.depreciation.annualDeduction), color: "text-[#2E86AB]" },
                { label: "10-yr Net Gain", value: fmtK(report.capitalGains.gainYear10 - report.capitalGains.totalTaxYear10), color: "text-emerald-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                  <div className={`text-lg font-bold leading-tight ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-[10px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {report.aiInsights.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {report.aiInsights.map((s, i) => (
                <span key={i} className="text-xs text-[#2E86AB]/80 border border-[#2E86AB]/20 bg-[#2E86AB]/5 px-3 py-1.5 rounded-full">{s}</span>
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

        {/* ── DEDUCTIONS ── */}
        {activeTab === "deductions" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              {/* Deduction table */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-white/40 uppercase tracking-widest">Available Deductions — {report.ownershipType}</div>
                    <div className="text-xs text-white/30">{report.deductions.length} line items</div>
                  </div>
                </div>
                {report.deductions.map(d => (
                  <div key={d.name} className="px-5 py-3.5 border-b border-white/[0.03] last:border-0 hover:bg-white/[0.02]">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-white/80 text-sm font-medium">{d.name}</span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-white/10 text-white/30"
                            style={{ borderColor: `${CAT_COLOR[d.category]}30`, color: CAT_COLOR[d.category] }}>
                            {d.category}
                          </span>
                          {!d.requiresItemizing && (
                            <span className="text-[10px] text-emerald-400 border border-emerald-500/20 bg-emerald-500/5 px-1.5 py-0.5 rounded-full">Above-the-line</span>
                          )}
                        </div>
                        <div className="text-white/30 text-xs leading-relaxed">{d.notes}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-emerald-400 font-bold text-sm">{fmt(d.annualAmount)}</div>
                        <div className="text-white/25 text-[10px]">annual</div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="px-5 py-3 bg-white/[0.02] border-t border-white/8 flex justify-between items-center">
                  <div>
                    <div className="text-white font-semibold">Total Deductions</div>
                    <div className="text-white/30 text-xs">Est. tax savings at 28% rate</div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400 font-bold text-lg">{fmt(report.totalAnnualDeductions)}</div>
                    <div className="text-[#2E86AB] text-sm font-medium">≈ {fmt(report.estimatedAnnualTaxSavings)} saved</div>
                  </div>
                </div>
              </div>

              {/* Depreciation detail */}
              {report.ownershipType !== "Primary Residence" && (
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                  <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Depreciation Schedule (27.5-Year Residential)</div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    {[
                      { label: "Improvement Value", value: fmt(report.depreciation.improvementValue), color: "text-white" },
                      { label: "Annual Deduction", value: fmt(report.depreciation.annualDeduction), color: "text-emerald-400" },
                      { label: "5-Year Cumulative", value: fmt(report.depreciation.accumulatedYear5), color: "text-[#2E86AB]" },
                      { label: "10-Year Cumulative", value: fmt(report.depreciation.accumulatedYear10), color: "text-amber-400" },
                    ].map(s => (
                      <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center">
                        <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                        <div className="text-white/25 text-[10px] mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-3 text-xs text-white/60 leading-relaxed">
                    {report.depreciation.notes}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Deduction by category donut-style */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">By Category</div>
                {Object.entries(
                  report.deductions.reduce((acc, d) => {
                    acc[d.category] = (acc[d.category] ?? 0) + d.annualAmount;
                    return acc;
                  }, {} as Record<string, number>)
                ).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => (
                  <div key={cat} className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span style={{ color: CAT_COLOR[cat] }}>{cat}</span>
                      <span className="text-white/50">{fmt(amt)}</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div className="h-full rounded-full" style={{
                        width: `${Math.round((amt / report.totalAnnualDeductions) * 100)}%`,
                        backgroundColor: CAT_COLOR[cat],
                        opacity: 0.7,
                      }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Opportunity Zone */}
              <div className={`rounded-2xl p-5 border ${report.opportunityZone.inZone ? "border-emerald-500/20 bg-emerald-500/5" : "border-white/5 bg-white/[0.02]"}`}>
                <div className="text-xs text-white/40 uppercase tracking-widest mb-2">Opportunity Zone</div>
                {report.opportunityZone.inZone ? (
                  <>
                    <div className="text-emerald-400 font-bold text-sm mb-2">✓ In Qualified OZ Tract</div>
                    <div className="text-white/30 text-[10px] mb-3">Tract ID: {report.opportunityZone.tractId}</div>
                    <div className="space-y-1.5">
                      {report.opportunityZone.benefits.map(b => (
                        <div key={b} className="flex items-start gap-1.5 text-xs text-white/50">
                          <span className="text-emerald-400 shrink-0">✓</span><span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-white/30 text-sm">Not in a Qualified Opportunity Zone. No special OZ tax treatment applies.</div>
                )}
              </div>

              {/* All key actions */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">All Priority Actions</div>
                {report.keyActions.map((action, i) => (
                  <div key={i} className="flex items-start gap-3 py-2 border-b border-white/[0.04] last:border-0">
                    <div className="w-5 h-5 rounded-full bg-[#2E86AB]/20 text-[#2E86AB] flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-bold">{i + 1}</div>
                    <span className="text-white/55 text-xs leading-relaxed">{action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── PROPERTY TAX ── */}
        {activeTab === "propertytax" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {/* Tax details */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Property Tax Assessment — {property.state}</div>
                {[
                  { label: "Assessed Value", value: fmt(report.propertyTax.assessedValue) },
                  { label: "Effective Tax Rate", value: `${report.propertyTax.effectiveRate}%` },
                  { label: "Millage Rate", value: `${report.propertyTax.millageRate} mills` },
                  { label: "Gross Annual Tax", value: fmt(report.propertyTax.annualTax) },
                  ...report.propertyTax.exemptions.map(e => ({ label: e.name, value: `−${fmt(e.savings)}` })),
                  { label: "Net Annual Tax", value: fmt(report.propertyTax.netAnnualTax) },
                  { label: "Monthly Escrow", value: fmt(Math.round(report.propertyTax.netAnnualTax / 12)) },
                  { label: "Next Reassessment", value: report.propertyTax.nextReassessmentYear.toString() },
                ].map(r => (
                  <div key={r.label} className="flex justify-between py-2.5 border-b border-white/[0.04] last:border-0 text-sm">
                    <span className="text-white/50">{r.label}</span>
                    <span className={r.label === "Net Annual Tax" ? "text-amber-400 font-bold" : r.label.includes("Exemption") || r.label.includes("Cap") || r.label.includes("Homes") ? "text-emerald-400" : "text-white"}>{r.value}</span>
                  </div>
                ))}
                <div className="mt-3 text-xs text-white/30">{report.propertyTax.stateRanking}</div>
              </div>

              {/* Appeal opportunity */}
              <div className={`rounded-2xl p-5 border ${report.propertyTax.appealPotential ? "border-amber-500/20 bg-amber-500/5" : "border-white/5 bg-white/[0.02]"}`}>
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Tax Appeal Analysis</div>
                {report.propertyTax.appealPotential ? (
                  <>
                    <div className="text-amber-400 font-bold text-xl mb-1">Appeal Recommended</div>
                    <div className="text-white/50 text-sm mb-4">Estimated annual savings if successful:</div>
                    <div className="text-3xl font-bold text-emerald-400 mb-4">{fmt(report.propertyTax.appealEstimatedSavings)}/yr</div>
                    <div className="space-y-2 text-xs text-white/50">
                      {[
                        "Gather 3–5 comparable sales (comps) from the past 6–12 months",
                        "Pull the assessor's property card — look for errors in sqft, beds, baths",
                        "File protest before your county's deadline (usually April–June)",
                        "Request informal hearing first before formal appeal board",
                        "Consider hiring a tax protest firm (contingency basis, typically 25–40% of savings)",
                      ].map((tip, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-amber-400 shrink-0">{i + 1}.</span><span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="text-white/40 text-sm">Assessment appears in line with market value. No strong appeal case identified at this time. Re-evaluate after the next reassessment cycle.</div>
                )}
              </div>
            </div>

            {/* State comparison */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">State Property Tax Rate Benchmarks</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { state: "NJ", rate: 2.23, label: "Highest" },
                  { state: "IL", rate: 2.08, label: "2nd Highest" },
                  { state: property.state, rate: report.propertyTax.effectiveRate, label: "This Property" },
                  { state: "HI", rate: 0.29, label: "Lowest" },
                ].map(s => (
                  <div key={s.state} className={`rounded-xl p-3 text-center border ${s.state === property.state ? "border-[#2E86AB]/30 bg-[#2E86AB]/5" : "border-white/5 bg-white/[0.03]"}`}>
                    <div className={`text-2xl font-bold mb-0.5 ${s.state === property.state ? "text-[#2E86AB]" : "text-white/60"}`}>{s.rate}%</div>
                    <div className="text-white/30 text-xs">{s.state} · {s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CAPITAL GAINS ── */}
        {activeTab === "capgains" && (
          <div className="space-y-5">
            {/* Scenario cards */}
            <div className="grid md:grid-cols-2 gap-5">
              {[
                { label: "Sell at Year 5", value: report.capitalGains.estimatedValueYear5, gain: report.capitalGains.gainYear5, taxable: report.capitalGains.taxableGainYear5, fedTax: report.capitalGains.federalTaxYear5, niit: report.capitalGains.niitYear5, stateTax: report.capitalGains.stateTaxYear5, total: report.capitalGains.totalTaxYear5, net: report.capitalGains.netProceedsYear5 },
                { label: "Sell at Year 10", value: report.capitalGains.estimatedValueYear10, gain: report.capitalGains.gainYear10, taxable: report.capitalGains.taxableGainYear10, fedTax: report.capitalGains.federalTaxYear10, niit: report.capitalGains.niitYear10, stateTax: report.capitalGains.stateTaxYear10, total: report.capitalGains.totalTaxYear10, net: report.capitalGains.netProceedsYear10 },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                  <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                    <div className="text-xs text-white/40 uppercase tracking-widest">{s.label}</div>
                  </div>
                  {[
                    { label: "Estimated Sale Price", value: fmt(s.value), color: "text-white font-semibold" },
                    { label: "Purchase Price", value: `−${fmt(property.price)}`, color: "text-white/50" },
                    { label: "Total Gain", value: fmt(s.gain), color: "text-emerald-400 font-semibold" },
                    { label: "Section 121 Exclusion", value: s.taxable < s.gain ? `−${fmt(report.capitalGains.exclusionAvailable)}` : "None", color: "text-[#2E86AB]" },
                    { label: "Taxable Gain", value: fmt(s.taxable), color: "text-amber-400" },
                    { label: "Federal Tax (20%)", value: `−${fmt(s.fedTax)}`, color: "text-red-400/80" },
                    ...(s.niit > 0 ? [{ label: "NIIT (3.8%)", value: `−${fmt(s.niit)}`, color: "text-red-400/60" }] : []),
                    ...(s.stateTax > 0 ? [{ label: `State Tax (${property.state})`, value: `−${fmt(s.stateTax)}`, color: "text-red-400/60" }] : []),
                    { label: "Total Tax Owed", value: `−${fmt(s.total)}`, color: "text-red-400 font-bold" },
                    { label: "Net Proceeds After Tax", value: fmt(s.net), color: "text-emerald-400 font-bold text-lg" },
                  ].map(r => (
                    <div key={r.label} className={`flex justify-between px-5 py-2.5 border-b border-white/[0.03] last:border-0 text-sm ${r.label === "Net Proceeds After Tax" ? "bg-white/[0.02]" : ""}`}>
                      <span className="text-white/50">{r.label}</span>
                      <span className={r.color}>{r.value}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Strategy */}
            <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-5">
              <div className="text-xs text-[#2E86AB] uppercase tracking-widest mb-2">Recommended Holding Strategy</div>
              <p className="text-white/70 text-sm leading-relaxed">{report.capitalGains.holdingStrategy}</p>
            </div>

            {/* Depreciation recapture note */}
            {report.ownershipType !== "Primary Residence" && report.depreciation.annualDeduction > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
                <span className="text-amber-400 font-medium">Depreciation Recapture (Section 1250): </span>
                Accumulated depreciation of {fmt(report.depreciation.accumulatedYear10)} (10-yr) is subject to 25% recapture tax at sale — separate from capital gains. This is in addition to the capital gains tax shown above. A 1031 exchange defers both recapture and capital gains.
              </div>
            )}
          </div>
        )}

        {/* ── WEALTH PROJECTION ── */}
        {activeTab === "wealth" && (
          <div className="space-y-5">
            {/* SVG chart */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">10-Year Wealth Building (Property Value, Equity, Net Worth Contribution)</div>
              {(() => {
                const data = report.wealthProjection;
                const w = 560; const h = 180;
                const pad = { l: 55, r: 20, t: 10, b: 30 };
                const maxVal = Math.max(...data.map(d => d.netWorthContribution));
                const xScale = (i: number) => pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r);
                const yScale = (v: number) => pad.t + (1 - v / maxVal) * (h - pad.t - pad.b);

                const lines = [
                  { key: "propertyValue" as const, color: "#2E86AB", label: "Property Value" },
                  { key: "equity" as const, color: "#10b981", label: "Equity" },
                  { key: "netWorthContribution" as const, color: "#a855f7", label: "Net Worth Contribution" },
                ];

                return (
                  <div className="overflow-x-auto">
                    <svg viewBox={`0 0 ${w} ${h + 30}`} className="w-full" style={{ minWidth: 320 }}>
                      {[0.25, 0.5, 0.75, 1].map(pct => (
                        <g key={pct}>
                          <line x1={pad.l} x2={w - pad.r} y1={yScale(maxVal * pct)} y2={yScale(maxVal * pct)} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                          <text x={pad.l - 5} y={yScale(maxVal * pct) + 4} textAnchor="end" fill="rgba(255,255,255,0.2)" fontSize="8">
                            {maxVal * pct >= 1_000_000 ? `$${(maxVal * pct / 1_000_000).toFixed(1)}M` : `$${(maxVal * pct / 1000).toFixed(0)}K`}
                          </text>
                        </g>
                      ))}
                      {lines.map(line => {
                        const path = data.map((d, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScale(d[line.key]).toFixed(1)}`).join(" ");
                        return (
                          <g key={line.key}>
                            <path d={path} fill="none" stroke={line.color} strokeWidth="2" strokeLinejoin="round" />
                            {data.map((d, i) => <circle key={i} cx={xScale(i)} cy={yScale(d[line.key])} r="2.5" fill={line.color} />)}
                          </g>
                        );
                      })}
                      {data.map((d, i) => (
                        <text key={d.year} x={xScale(i)} y={h + 15} textAnchor="middle" fill="rgba(255,255,255,0.2)" fontSize="9">Yr{d.year}</text>
                      ))}
                      <g transform={`translate(${pad.l}, ${h + 22})`}>
                        {lines.map((l, i) => (
                          <g key={l.key} transform={`translate(${i * 130}, 0)`}>
                            <line x1={0} y1={4} x2={16} y2={4} stroke={l.color} strokeWidth="2" />
                            <text x={20} y={8} fill="rgba(255,255,255,0.35)" fontSize="9">{l.label}</text>
                          </g>
                        ))}
                      </g>
                    </svg>
                  </div>
                );
              })()}
            </div>

            {/* Table */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Year-by-Year Wealth Breakdown</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Year", "Property Value", "Loan Balance", "Equity", "Cumul. Rent", "Tax Savings", "Net Worth ↑"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.wealthProjection.map(row => (
                      <tr key={row.year} className={`border-b border-white/[0.03] hover:bg-white/[0.02] ${row.year === 5 || row.year === 10 ? "bg-[#2E86AB]/5" : ""}`}>
                        <td className="px-4 py-2.5 text-white/50 text-xs">Year {row.year}{row.year === 5 || row.year === 10 ? " ★" : ""}</td>
                        <td className="px-4 py-2.5 text-white text-xs font-medium">{fmtK(row.propertyValue)}</td>
                        <td className="px-4 py-2.5 text-white/40 text-xs">{fmtK(row.loanBalance)}</td>
                        <td className="px-4 py-2.5 text-[#2E86AB] text-xs font-medium">{fmtK(row.equity)}</td>
                        <td className="px-4 py-2.5 text-emerald-400 text-xs">{row.cumulativeRentIncome > 0 ? fmtK(row.cumulativeRentIncome) : "—"}</td>
                        <td className="px-4 py-2.5 text-amber-400 text-xs">{fmtK(row.cumulativeTaxSavings)}</td>
                        <td className="px-4 py-2.5 text-purple-400 text-xs font-medium">{fmtK(row.netWorthContribution)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── 1031 & EXCHANGES ── */}
        {activeTab === "exchange" && (
          <div className="space-y-5">
            <div className="space-y-4">
              {report.exchangeScenarios.map(ex => (
                <div key={ex.type} className={`bg-white/[0.02] border rounded-2xl p-5 ${!ex.available ? "opacity-50 border-white/5" : ex.type === "1031 Like-Kind" ? "border-[#2E86AB]/15" : "border-white/5"}`}>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-bold">{ex.type} Exchange</h3>
                        {!ex.available && <span className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 rounded-full">Not Available for {report.ownershipType}</span>}
                        {ex.type === "1031 Like-Kind" && ex.available && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Most Common</span>}
                      </div>
                      <div className="text-white/35 text-xs">{ex.timeline}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-2xl font-bold text-emerald-400">{fmtK(ex.deferredTax)}</div>
                      <div className="text-white/25 text-[10px]">tax deferred</div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-white/30 text-xs mb-2">Requirements</div>
                      {ex.requirements.map(r => (
                        <div key={r} className="flex items-start gap-1.5 text-xs text-white/50 mb-1.5">
                          <span className="text-amber-400 shrink-0">→</span><span>{r}</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="text-white/30 text-xs mb-2">Best For</div>
                      <p className="text-white/60 text-sm mb-3">{ex.bestFor}</p>
                      <p className="text-white/40 text-xs leading-relaxed">{ex.notes}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Power of deferral */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">The Power of Tax Deferral</div>
              {(() => {
                const deferred = report.capitalGains.totalTaxYear10;
                const compounded = Math.round(deferred * Math.pow(1.08, 20));
                return (
                  <div className="grid md:grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-red-400 mb-1">{fmtK(deferred)}</div>
                      <div className="text-white/30 text-xs">Tax paid today (no exchange)</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-[#2E86AB] mb-1">{fmtK(deferred)}</div>
                      <div className="text-white/30 text-xs">Reinvested via 1031 exchange</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-emerald-400 mb-1">{fmtK(compounded)}</div>
                      <div className="text-white/30 text-xs">Potential value in 20 yrs at 8%</div>
                    </div>
                  </div>
                );
              })()}
              <p className="text-white/30 text-xs mt-4 leading-relaxed border-t border-white/5 pt-4">
                A 1031 exchange puts the government's tax money to work for you. By deferring taxes and reinvesting the full proceeds, your capital compounds significantly faster. Many real estate dynasties are built through successive 1031 exchanges.
              </p>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
              <span className="text-amber-400 font-medium">Critical Timing: </span>
              1031 exchange funds cannot touch your hands — you must work with a Qualified Intermediary (QI) before closing. Starting the process after closing forfeits your exchange rights permanently. Consult a QI and tax attorney before listing the property for sale.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
