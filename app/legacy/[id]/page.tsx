"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateLegacyReport, TransferStrategy, ExitMethod } from "@/lib/legacy";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const COMPLEXITY_COLOR: Record<string, string> = {
  Low: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  Medium: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  High: "text-red-400 border-red-500/30 bg-red-500/10",
};

const EXIT_ICON: Record<ExitMethod, string> = {
  "Outright Sale": "💰",
  "Installment Sale": "📋",
  "1031 Exchange": "🔄",
  "UPREIT": "🏢",
  "Gift/Bequest": "🎁",
  "Conservation Easement": "🌿",
};

const URGENCY_COLOR: Record<string, string> = {
  "Now": "text-red-400 border-red-500/30 bg-red-500/10",
  "1-3 Years": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "3-5 Years": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  "5+ Years": "text-white/40 border-white/10 bg-white/5",
};

const CAT_COLOR: Record<string, string> = {
  Estate: "#2E86AB",
  Tax: "#f97316",
  Transfer: "#10b981",
  Entity: "#a855f7",
  Charitable: "#ec4899",
};

export default function LegacyDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"estate" | "transfer" | "exit" | "charitable" | "timeline">("estate");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏛️</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/legacy" className="text-[#2E86AB] hover:underline">← Back to Exit & Legacy</Link>
        </div>
      </div>
    );
  }

  const report = generateLegacyReport(property);
  const { estateOverview: e, installmentSale: inst } = report;

  const tabs = [
    { id: "estate", label: "Estate Overview" },
    { id: "transfer", label: "Transfer Strategies" },
    { id: "exit", label: "Exit Scenarios" },
    { id: "charitable", label: "Charitable Giving" },
    { id: "timeline", label: "Legacy Timeline" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/legacy" className="text-white/40 text-sm hover:text-white/70 transition-colors">← Exit & Legacy</Link>
          <div className="ml-auto">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${e.estimatedEstateTax > 0 ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"}`}>
              {e.estimatedEstateTax > 0 ? "Estate Tax Exposure" : "Below Fed. Threshold"}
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
                <div className="text-white font-bold text-xl">{fmtK(e.stepUpBasisBenefit)}</div>
                <div className="text-white/40 text-xs">step-up basis benefit</div>
              </div>
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · {property.sqft.toLocaleString()} sqft · Built {property.yearBuilt}</p>
              <div className="text-xs text-white/30 mb-2">Urgent Actions</div>
              <div className="space-y-1.5">
                {report.urgentActions.slice(0, 3).map((action, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-bold ${i === 0 ? "bg-red-500/20 text-red-400" : "bg-[#2E86AB]/20 text-[#2E86AB]"}`}>{i + 1}</div>
                    <span className="text-white/60">{action}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              {[
                { label: "Est. Estate Value", value: fmtK(e.grossEstateValue), color: "text-white" },
                { label: "Estate Tax Owed", value: e.estimatedEstateTax > 0 ? fmtK(e.estimatedEstateTax) : "None", color: e.estimatedEstateTax > 0 ? "text-red-400" : "text-emerald-400" },
                { label: "Unrealized Gain", value: fmtK(e.unrealizedGain), color: "text-amber-400" },
                { label: "Step-Up Benefit", value: fmtK(e.stepUpBasisBenefit), color: "text-emerald-400" },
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

        {/* ── ESTATE OVERVIEW ── */}
        {activeTab === "estate" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              {/* Estate breakdown */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Estate Value Analysis</div>
                </div>
                {[
                  { label: "This Property (FMV)", value: fmtK(e.propertyFMV), color: "text-white font-semibold" },
                  { label: "Other Estimated Assets", value: fmtK(e.grossEstateValue - e.propertyFMV), color: "text-white/60" },
                  { label: "Gross Taxable Estate", value: fmtK(e.grossEstateValue), color: "text-white font-bold" },
                  { label: "Federal Exemption (2024)", value: `−$13.61M`, color: "text-emerald-400" },
                  { label: "Taxable Above Exemption", value: Math.max(0, e.grossEstateValue - e.federalExemption) > 0 ? fmtK(Math.max(0, e.grossEstateValue - e.federalExemption)) : "None", color: "text-amber-400" },
                  { label: "Federal Estate Tax (40%)", value: e.estimatedEstateTax > 0 ? fmtK(e.estimatedEstateTax) : "None", color: e.estimatedEstateTax > 0 ? "text-red-400 font-bold" : "text-emerald-400" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between px-5 py-3 border-b border-white/[0.03] last:border-0 text-sm">
                    <span className="text-white/50">{r.label}</span>
                    <span className={r.color}>{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Property basis */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Property Cost Basis & Gain</div>
                </div>
                {[
                  { label: "Original Purchase Price", value: fmt(Math.round(e.propertyFMV / 1.15)), color: "text-white" },
                  { label: "Accumulated Depreciation", value: `−${fmt(e.accruedDepreciation)}`, color: "text-amber-400" },
                  { label: "Adjusted Cost Basis", value: fmt(e.adjustedCostBasis), color: "text-white" },
                  { label: "Current FMV", value: fmt(e.propertyFMV), color: "text-white font-semibold" },
                  { label: "Unrealized Capital Gain", value: fmt(e.unrealizedGain), color: "text-emerald-400 font-bold" },
                  { label: "Est. Tax if Sold Now (23.8% + recapture)", value: fmt(Math.round(e.unrealizedGain * 0.238 + e.accruedDepreciation * 0.25)), color: "text-red-400" },
                  { label: "Step-Up Benefit at Death", value: fmt(e.stepUpBasisBenefit), color: "text-[#2E86AB] font-semibold" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between px-5 py-3 border-b border-white/[0.03] last:border-0 text-sm">
                    <span className="text-white/50">{r.label}</span>
                    <span className={r.color}>{r.value}</span>
                  </div>
                ))}
                <div className="px-5 py-3 bg-[#2E86AB]/5 border-t border-[#2E86AB]/15 text-xs text-white/50">{e.notes}</div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* 2026 sunset warning */}
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
                <div className="text-red-400 font-bold text-sm mb-2">⚠ 2026 Exemption Sunset</div>
                <div className="text-white/60 text-xs leading-relaxed mb-3">
                  The Tax Cuts and Jobs Act estate tax exemption ($13.61M) is scheduled to be cut roughly in half in 2026 — dropping to approximately $7M. If your estate exceeds $7M, you may have a limited window to use the current high exemption through gifting or trust strategies.
                </div>
                <div className="text-xs font-medium text-red-400">Potential exposure if sunset: {fmtK(Math.max(0, e.grossEstateValue - 7_000_000) * 0.40)}</div>
              </div>

              {/* Entity structures */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Recommended Entity</div>
                {report.entityStructures.filter(s => s.recommended).slice(0, 2).map(s => (
                  <div key={s.type} className="mb-4 last:mb-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-medium text-sm">{s.type}</span>
                      <span className="text-xs text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Recommended</span>
                    </div>
                    <div className="text-white/40 text-xs leading-relaxed mb-2">{s.description}</div>
                    <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                      <div className="bg-white/[0.03] rounded-lg p-1.5 text-center">
                        <div className="text-white/60">{s.liabilityProtection}</div>
                        <div className="text-white/25">Liability</div>
                      </div>
                      <div className="bg-white/[0.03] rounded-lg p-1.5 text-center">
                        <div className="text-white/60">{s.discountForGifting > 0 ? `${s.discountForGifting}%` : "None"}</div>
                        <div className="text-white/25">Gift Discount</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* All urgent actions */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">All Urgent Actions</div>
                {report.urgentActions.map((action, i) => (
                  <div key={i} className="flex items-start gap-3 py-2.5 border-b border-white/[0.04] last:border-0">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[9px] font-bold ${i === 0 ? "bg-red-500/20 text-red-400" : "bg-[#2E86AB]/20 text-[#2E86AB]"}`}>{i + 1}</div>
                    <span className="text-white/55 text-xs leading-relaxed">{action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TRANSFER STRATEGIES ── */}
        {activeTab === "transfer" && (
          <div className="space-y-4">
            {report.transferOptions.map(opt => (
              <div key={opt.strategy} className={`bg-white/[0.02] border rounded-2xl p-5 ${opt.strategy === (report.topRecommendation as TransferStrategy) ? "border-[#2E86AB]/20" : "border-white/5"}`}>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-white font-bold">{opt.strategy}</h3>
                      {opt.strategy === report.topRecommendation && (
                        <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Best for This Property</span>
                      )}
                      <span className={`text-[10px] border px-1.5 py-0.5 rounded-full ${COMPLEXITY_COLOR[opt.complexity]}`}>{opt.complexity} Complexity</span>
                    </div>
                    <div className="text-white/40 text-xs mb-3">{opt.timeHorizon}</div>
                    <p className="text-white/60 text-sm mb-3">{opt.description}</p>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <div className="text-white/30 text-xs mb-1.5">Requirements</div>
                        {opt.requirements.map(r => (
                          <div key={r} className="flex items-start gap-1.5 text-xs text-white/50 mb-1">
                            <span className="text-amber-400 shrink-0">→</span><span>{r}</span>
                          </div>
                        ))}
                      </div>
                      <div>
                        <div className="text-white/30 text-xs mb-1.5">Best For</div>
                        <p className="text-white/60 text-xs mb-3">{opt.bestFor}</p>
                        <div className="text-white/30 text-xs mb-1.5">Risk</div>
                        <p className="text-white/40 text-xs">{opt.risks}</p>
                      </div>
                    </div>
                  </div>

                  <div className="md:w-44 shrink-0 space-y-3">
                    <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                      <div className="text-emerald-400 font-bold text-xl">{fmtK(opt.taxSavings)}</div>
                      <div className="text-white/25 text-[10px] mt-0.5">Tax Savings</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                      <div className="text-[#2E86AB] font-bold text-xl">{opt.estateRemoval > 0 ? fmtK(opt.estateRemoval) : "None"}</div>
                      <div className="text-white/25 text-[10px] mt-0.5">Estate Removed</div>
                    </div>
                    {opt.giftTaxImpact > 0 && (
                      <div className="bg-white/[0.03] rounded-xl p-3 text-center">
                        <div className="text-amber-400 font-bold text-xl">{fmtK(opt.giftTaxImpact)}</div>
                        <div className="text-white/25 text-[10px] mt-0.5">Gift Tax Impact</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Entity comparison table */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Entity Structure Comparison</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Entity", "Liability", "Gift Discount", "Formation", "Annual Cost", "Tax Treatment"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.entityStructures.map(s => (
                      <tr key={s.type} className={`border-b border-white/[0.03] hover:bg-white/[0.02] ${s.recommended ? "bg-[#2E86AB]/5" : ""}`}>
                        <td className="px-4 py-2.5">
                          <span className={`text-xs font-medium ${s.recommended ? "text-[#2E86AB]" : "text-white/60"}`}>{s.type}</span>
                          {s.recommended && <span className="ml-1 text-[9px] text-[#2E86AB]/60">★</span>}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-white/50">{s.liabilityProtection}</td>
                        <td className="px-4 py-2.5 text-xs text-emerald-400">{s.discountForGifting > 0 ? `${s.discountForGifting}%` : "—"}</td>
                        <td className="px-4 py-2.5 text-xs text-white/50">{s.formationCost > 0 ? fmt(s.formationCost) : "Free"}</td>
                        <td className="px-4 py-2.5 text-xs text-white/50">{s.annualCost > 0 ? fmt(s.annualCost) : "Free"}</td>
                        <td className="px-4 py-2.5 text-xs text-white/40 max-w-[200px] truncate">{s.taxTreatment}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── EXIT SCENARIOS ── */}
        {activeTab === "exit" && (
          <div className="space-y-5">
            {/* Scenario comparison */}
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {report.exitScenarios.map(s => (
                <div key={s.method} className={`bg-white/[0.02] border rounded-2xl p-5 ${s.method === "1031 Exchange" ? "border-[#2E86AB]/15" : "border-white/5"}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{EXIT_ICON[s.method]}</span>
                    <div>
                      <div className="text-white font-medium text-sm">{s.method}</div>
                      <span className={`text-[10px] border px-1.5 py-0.5 rounded-full ${COMPLEXITY_COLOR[s.complexity]}`}>{s.complexity}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                      <div className="text-sm font-bold text-white">{s.netProceeds > 0 ? fmtK(s.netProceeds) : "—"}</div>
                      <div className="text-[10px] text-white/30">Net Proceeds</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                      <div className={`text-sm font-bold ${s.taxOwed === 0 ? "text-emerald-400" : "text-red-400"}`}>{s.taxOwed === 0 ? "Deferred" : fmtK(s.taxOwed)}</div>
                      <div className="text-[10px] text-white/30">Tax</div>
                    </div>
                  </div>
                  <div className="text-xs text-white/30 mb-2">{s.timeToClose}</div>
                  <p className="text-white/50 text-xs leading-relaxed">{s.summary}</p>
                  {s.charityBenefit > 0 && (
                    <div className="mt-2 text-xs text-pink-400">+ {fmtK(s.charityBenefit)} charitable benefit</div>
                  )}
                </div>
              ))}
            </div>

            {/* Installment sale detail */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="flex justify-between items-center">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Installment Sale Deep Dive</div>
                  <div className="text-xs text-white/30">{inst.termYears}-year note at {inst.interestRate.toFixed(1)}%</div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x divide-white/5">
                <div>
                  {[
                    { label: "Sale Price", value: fmt(inst.salePrice) },
                    { label: "Down Payment (20%)", value: fmt(inst.downPaymentAmt) },
                    { label: "Seller Note Balance", value: fmt(inst.salePrice - inst.downPaymentAmt) },
                    { label: "Interest Rate", value: `${inst.interestRate.toFixed(1)}%` },
                    { label: "Monthly Payment", value: fmt(inst.monthlyPayment) },
                    { label: "Total Interest Earned", value: fmt(inst.totalInterestIncome) },
                    { label: "Gross Profit %", value: `${Math.round(inst.grossProfitPct * 100)}%` },
                    { label: "Annual Taxable Principal", value: fmt(inst.annualTaxablePrincipal) },
                    { label: "Annual Interest Income", value: fmt(inst.annualInterestIncome) },
                  ].map(r => (
                    <div key={r.label} className="flex justify-between px-5 py-3 border-b border-white/[0.03] last:border-0 text-sm">
                      <span className="text-white/50">{r.label}</span>
                      <span className="text-white">{r.value}</span>
                    </div>
                  ))}
                </div>
                <div className="p-5">
                  <div className="mb-4">
                    <div className="text-white/30 text-xs mb-2">Pros</div>
                    {inst.pros.map(p => (
                      <div key={p} className="flex items-start gap-1.5 text-xs text-white/55 mb-2">
                        <span className="text-emerald-400 shrink-0">✓</span><span>{p}</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="text-white/30 text-xs mb-2">Cons</div>
                    {inst.cons.map(c => (
                      <div key={c} className="flex items-start gap-1.5 text-xs text-white/55 mb-2">
                        <span className="text-red-400/70 shrink-0">✗</span><span>{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── CHARITABLE GIVING ── */}
        {activeTab === "charitable" && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {report.charitableOptions.map(opt => (
                <div key={opt.vehicle} className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="text-white font-bold mb-0.5">{opt.vehicle}</div>
                      <p className="text-white/50 text-xs leading-relaxed">{opt.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-pink-400 font-bold text-lg">{fmtK(opt.charitableDeduction)}</div>
                      <div className="text-white/25 text-[10px]">deduction</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                      <div className="text-sm font-bold text-emerald-400">{fmtK(opt.taxSavingsAt37Pct)}</div>
                      <div className="text-[10px] text-white/30">Tax Savings</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                      <div className={`text-sm font-bold ${opt.incomeStream > 0 ? "text-[#2E86AB]" : "text-white/30"}`}>
                        {opt.incomeStream > 0 ? `${fmtK(opt.incomeStream)}/yr` : "None"}
                      </div>
                      <div className="text-[10px] text-white/30">Income</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                      <div className={`text-sm font-bold ${opt.propertyTransferred ? "text-amber-400" : "text-emerald-400"}`}>
                        {opt.propertyTransferred ? "Transfer" : "Keep"}
                      </div>
                      <div className="text-[10px] text-white/30">Property</div>
                    </div>
                  </div>

                  <div className="text-white/30 text-xs mb-1.5">Requirements</div>
                  {opt.requirements.map(r => (
                    <div key={r} className="flex items-start gap-1.5 text-xs text-white/50 mb-1">
                      <span className="text-amber-400 shrink-0">→</span><span>{r}</span>
                    </div>
                  ))}
                  <div className="mt-3 text-xs text-white/30 italic">{opt.bestFor}</div>
                </div>
              ))}
            </div>

            {/* Charitable comparison SVG */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Tax Savings Comparison</div>
              {(() => {
                const maxSavings = Math.max(...report.charitableOptions.map(o => o.taxSavingsAt37Pct));
                return (
                  <div className="space-y-3">
                    {report.charitableOptions.sort((a, b) => b.taxSavingsAt37Pct - a.taxSavingsAt37Pct).map(o => (
                      <div key={o.vehicle}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white/60">{o.vehicle}</span>
                          <span className="text-pink-400">{fmtK(o.taxSavingsAt37Pct)} saved</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                          <div className="h-full rounded-full bg-pink-500/60 transition-all" style={{ width: `${(o.taxSavingsAt37Pct / maxSavings) * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
              <div className="mt-4 text-xs text-white/30">Tax savings calculated at 37% marginal rate. Actual savings depend on your effective tax rate, AGI limitations, and state tax deductibility. Consult a tax advisor.</div>
            </div>
          </div>
        )}

        {/* ── LEGACY TIMELINE ── */}
        {activeTab === "timeline" && (
          <div className="space-y-5">
            {/* Group by urgency */}
            {(["Now", "1-3 Years", "3-5 Years", "5+ Years"] as const).map(urgency => {
              const items = report.timeline.filter(t => t.urgency === urgency);
              if (items.length === 0) return null;
              return (
                <div key={urgency}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${URGENCY_COLOR[urgency]}`}>{urgency}</span>
                    <div className="flex-1 h-px bg-white/5" />
                    <span className="text-xs text-white/25">{items.length} action{items.length > 1 ? "s" : ""}</span>
                  </div>
                  <div className="space-y-2">
                    {items.map((item, i) => (
                      <div key={i} className="bg-white/[0.02] border border-white/5 rounded-xl px-5 py-3.5 flex items-start gap-4">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ backgroundColor: `${CAT_COLOR[item.category]}20` }}>
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: CAT_COLOR[item.category] }} />
                        </div>
                        <div className="flex-1">
                          <div className="text-white/80 text-sm mb-0.5">{item.action}</div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-white/10 text-white/30" style={{ borderColor: `${CAT_COLOR[item.category]}30`, color: CAT_COLOR[item.category] }}>{item.category}</span>
                            {item.year > 0 && <span className="text-white/25 text-xs">Year {item.year}</span>}
                          </div>
                        </div>
                        {item.estimatedSavings > 0 && (
                          <div className="text-right shrink-0">
                            <div className="text-emerald-400 text-sm font-medium">{fmtK(item.estimatedSavings)}</div>
                            <div className="text-white/25 text-[10px]">potential savings</div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Total savings potential */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Total Legacy Savings Potential</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {(["Now", "1-3 Years", "3-5 Years", "5+ Years"] as const).map(urgency => {
                  const total = report.timeline.filter(t => t.urgency === urgency).reduce((s, t) => s + t.estimatedSavings, 0);
                  return (
                    <div key={urgency} className={`rounded-xl p-3 text-center border ${URGENCY_COLOR[urgency]} bg-opacity-10`}>
                      <div className="text-xl font-bold mb-0.5">{fmtK(total)}</div>
                      <div className="text-[10px] opacity-60">{urgency}</div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 text-center">
                <div className="text-2xl font-bold text-white mb-0.5">{fmtK(report.timeline.reduce((s, t) => s + t.estimatedSavings, 0))}</div>
                <div className="text-white/30 text-xs">Total estimated savings across all timeline actions</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
