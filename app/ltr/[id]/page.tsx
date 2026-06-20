"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateLTRReport, LeaseType } from "@/lib/ltr";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const TIER_STYLE: Record<string, string> = {
  Premium: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  Standard: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Value: "text-amber-400 border-amber-500/30 bg-amber-500/10",
};

const VACANCY_STYLE: Record<string, string> = {
  Low: "text-emerald-400",
  Moderate: "text-amber-400",
  High: "text-red-400",
};

const LEASE_TABS: LeaseType[] = ["Month-to-Month", "6-Month", "12-Month", "24-Month"];

export default function LTRDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"rent" | "screening" | "vacancy" | "growth" | "management">("rent");
  const [selectedLease, setSelectedLease] = useState<LeaseType>("12-Month");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏘</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/ltr" className="text-[#2E86AB] hover:underline">← Back to LTR OS</Link>
        </div>
      </div>
    );
  }

  const report = generateLTRReport(property);
  const activeLease = report.leaseScenarios.find(s => s.type === selectedLease)!;

  const tabs = [
    { id: "rent", label: "Rent & Comps" },
    { id: "screening", label: "Tenant Screening" },
    { id: "vacancy", label: "Vacancy & Turnover" },
    { id: "growth", label: "10-Year Projection" },
    { id: "management", label: "PM Options" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/ltr" className="text-white/40 text-sm hover:text-white/70 transition-colors">← LTR OS</Link>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-48 rounded-xl shrink-0 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative z-10">
                <div className="text-white font-bold text-2xl">${report.marketRent.toLocaleString()}<span className="text-white/50 font-normal text-sm">/mo</span></div>
                <div className="text-white/40 text-xs">${report.rentRangeMin.toLocaleString()} – ${report.rentRangeMax.toLocaleString()} range</div>
              </div>
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · {property.sqft.toLocaleString()} sqft · Built {property.yearBuilt}</p>

              {/* Lease selector */}
              <div className="mb-3">
                <div className="text-xs text-white/30 mb-2">Lease Type</div>
                <div className="flex gap-2 flex-wrap">
                  {LEASE_TABS.map(lt => (
                    <button key={lt} onClick={() => setSelectedLease(lt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                        selectedLease === lt ? "bg-[#2E86AB]/20 border-[#2E86AB]/40 text-[#2E86AB]" : "border-white/10 text-white/40 hover:text-white/60"
                      }`}>
                      {lt}
                    </button>
                  ))}
                </div>
              </div>

              {activeLease && (
                <div className="bg-white/[0.02] rounded-xl p-3 border border-white/5 text-xs text-white/50">
                  <span className="text-white font-medium">${activeLease.monthlyRent.toLocaleString()}/mo</span>
                  {activeLease.premiumDiscount !== 0 && (
                    <span className={`ml-2 ${activeLease.premiumDiscount > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      ({activeLease.premiumDiscount > 0 ? "+" : ""}{activeLease.premiumDiscount}% vs 12-mo)
                    </span>
                  )}
                  <span className="mx-2">·</span>{activeLease.notes}
                </div>
              )}
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              {[
                { label: "Gross Yield", value: `${report.grossYield}%`, color: report.grossYield >= 7 ? "text-emerald-400" : report.grossYield >= 5.5 ? "text-amber-400" : "text-red-400" },
                { label: "Net Yield", value: `${report.netYield}%`, color: report.netYield >= 4 ? "text-emerald-400" : report.netYield >= 2 ? "text-amber-400" : "text-red-400" },
                { label: "Annual NOI", value: fmtK(report.noi), color: report.noi > 0 ? "text-emerald-400" : "text-red-400" },
                { label: "Cash-on-Cash", value: `${report.cashOnCash}%`, color: report.cashOnCash >= 4 ? "text-emerald-400" : report.cashOnCash >= 0 ? "text-amber-400" : "text-red-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-white/35 text-[10px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Insights */}
          {report.aiInsights.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {report.aiInsights.map((s, i) => (
                <span key={i} className="text-xs text-[#2E86AB]/80 border border-[#2E86AB]/20 bg-[#2E86AB]/5 px-3 py-1.5 rounded-full">{s}</span>
              ))}
            </div>
          )}
          {report.redFlags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {report.redFlags.map((f, i) => (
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

        {/* ── RENT & COMPS ── */}
        {activeTab === "rent" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              {/* Comps table */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="flex justify-between items-center">
                    <div className="text-xs text-white/40 uppercase tracking-widest">Rental Comparables</div>
                    <div className="text-xs text-white/25">Active listings within 3 miles</div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/5">
                        {["Address", "Bd/Ba", "Sqft", "Rent", "$/sqft", "DOM", "Lease", "Yr Built"].map(h => (
                          <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {report.comparables.map((c, i) => (
                        <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                          <td className="px-4 py-3 text-white/70 text-xs">{c.address}</td>
                          <td className="px-4 py-3 text-white/50 text-xs">{c.beds}/{c.baths}</td>
                          <td className="px-4 py-3 text-white/50 text-xs">{c.sqft.toLocaleString()}</td>
                          <td className="px-4 py-3 text-[#2E86AB] font-medium text-xs">${c.rent.toLocaleString()}</td>
                          <td className="px-4 py-3 text-white/40 text-xs">${(c.rent / c.sqft).toFixed(2)}</td>
                          <td className={`px-4 py-3 text-xs ${c.daysOnMarket <= 7 ? "text-emerald-400" : c.daysOnMarket <= 21 ? "text-amber-400" : "text-red-400"}`}>{c.daysOnMarket}d</td>
                          <td className="px-4 py-3 text-white/40 text-xs">{c.leaseType}</td>
                          <td className="px-4 py-3 text-white/30 text-xs">{c.yearBuilt}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-3 gap-4 px-5 py-3 border-t border-white/5 bg-white/[0.02]">
                  {(() => {
                    const avg = Math.round(report.comparables.reduce((s, c) => s + c.rent, 0) / report.comparables.length);
                    const avgDom = Math.round(report.comparables.reduce((s, c) => s + c.daysOnMarket, 0) / report.comparables.length);
                    const avgPsf = (report.comparables.reduce((s, c) => s + c.rent / c.sqft, 0) / report.comparables.length).toFixed(2);
                    return [
                      { label: "Avg Comp Rent", value: `$${avg.toLocaleString()}`, sub: `vs your est. $${report.marketRent.toLocaleString()}`, color: report.marketRent >= avg ? "text-emerald-400" : "text-red-400" },
                      { label: "Avg Days on Market", value: `${avgDom} days`, sub: "Healthy if <21", color: avgDom <= 21 ? "text-emerald-400" : "text-amber-400" },
                      { label: "Avg Rent/Sqft", value: `$${avgPsf}`, sub: `Your est. $${report.rentPerSqft}`, color: "text-[#2E86AB]" },
                    ].map(s => (
                      <div key={s.label}>
                        <div className="text-white/30 text-[10px] mb-0.5">{s.label}</div>
                        <div className={`font-semibold text-sm ${s.color}`}>{s.value}</div>
                        <div className="text-white/20 text-[10px]">{s.sub}</div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* Lease scenarios */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Lease Structure Comparison</div>
                </div>
                {report.leaseScenarios.map(s => (
                  <div key={s.type} className={`px-5 py-4 border-b border-white/[0.03] last:border-0 cursor-pointer transition-all ${selectedLease === s.type ? "bg-[#2E86AB]/5 border-l-2 border-l-[#2E86AB]" : "hover:bg-white/[0.02]"}`}
                    onClick={() => setSelectedLease(s.type)}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-medium text-sm">{s.type}</span>
                          {s.premiumDiscount !== 0 && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${s.premiumDiscount > 0 ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-red-400 border-red-500/30 bg-red-500/10"}`}>
                              {s.premiumDiscount > 0 ? "+" : ""}{s.premiumDiscount}% premium
                            </span>
                          )}
                        </div>
                        <p className="text-white/40 text-xs">{s.bestFor}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-white font-bold">${s.monthlyRent.toLocaleString()}<span className="text-white/40 font-normal text-xs">/mo</span></div>
                        <div className="text-white/30 text-xs">{fmtK(s.annualRent)}/yr</div>
                      </div>
                    </div>
                    <div className="flex gap-4 mt-2 text-[10px]">
                      <div><span className="text-white/25">Stability </span><span className="text-white/60">{"█".repeat(s.stabilityScore)}{"░".repeat(10 - s.stabilityScore)}</span></div>
                      <div><span className="text-white/25">Flexibility </span><span className="text-white/60">{"█".repeat(s.flexibilityScore)}{"░".repeat(10 - s.flexibilityScore)}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* P&L */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Annual P&L</div>
                {[
                  { label: "Gross Rent", value: fmt(report.marketRent * 12), color: "text-white" },
                  ...report.expenses.map(e => ({ label: e.category.split("(")[0].trim(), value: `−${fmt(e.annual)}`, color: "text-red-400/70" })),
                  { label: "NOI", value: fmt(report.noi), color: report.noi > 0 ? "text-emerald-400 font-bold" : "text-red-400 font-bold" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between py-1.5 border-b border-white/[0.04] last:border-0 text-xs">
                    <span className="text-white/50">{r.label}</span>
                    <span className={r.color}>{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Expense pct chart */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Expense Breakdown</div>
                {report.expenses.map(e => (
                  <div key={e.category} className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/50">{e.category.split("(")[0].trim()}</span>
                      <span className="text-white/40">{e.pctOfRent}%</span>
                    </div>
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div className="h-full bg-red-400/50 rounded-full" style={{ width: `${Math.min(100, e.pctOfRent * 3)}%` }} />
                    </div>
                  </div>
                ))}
                <div className="mt-3 pt-3 border-t border-white/5 flex justify-between text-xs">
                  <span className="text-white/50">Total Expense Ratio</span>
                  <span className="text-white font-medium">{Math.round((report.totalExpenses / (report.marketRent * 12)) * 100)}%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TENANT SCREENING ── */}
        {activeTab === "screening" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-3 gap-5">
              {report.tenantProfiles.map(profile => (
                <div key={profile.tier} className={`bg-white/[0.02] border rounded-2xl p-5 ${profile.tier === "Standard" ? "border-[#2E86AB]/20" : "border-white/5"}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${TIER_STYLE[profile.tier]}`}>{profile.tier}</span>
                      {profile.tier === "Standard" && <div className="text-[10px] text-[#2E86AB] mt-1">Recommended</div>}
                    </div>
                    <div className="text-right">
                      <div className="text-white/40 text-[10px]">Approval rate</div>
                      <div className="text-white text-xs font-medium">{profile.approvalRate}</div>
                    </div>
                  </div>

                  <p className="text-white/50 text-xs leading-relaxed mb-4">{profile.description}</p>

                  <div className="space-y-2.5 text-xs">
                    {[
                      { label: "Min Credit Score", value: `${profile.minCreditScore}+` },
                      { label: "Income Requirement", value: `${profile.minIncomeMultiple}× rent = ${fmt(report.marketRent * profile.minIncomeMultiple)}/mo` },
                      { label: "Max Debt-to-Income", value: `${profile.maxDTI}%` },
                      { label: "Security Deposit", value: `${profile.depositMultiple} months = ${fmt(report.marketRent * profile.depositMultiple)}` },
                    ].map(r => (
                      <div key={r.label} className="flex justify-between py-1.5 border-b border-white/[0.04] last:border-0">
                        <span className="text-white/40">{r.label}</span>
                        <span className="text-white font-medium">{r.value}</span>
                      </div>
                    ))}

                    <div className="pt-1">
                      <div className="text-white/30 mb-2">Checks Required</div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: "Background", active: profile.backgroundCheck },
                          { label: "Eviction", active: profile.evictionCheck },
                          { label: "References", active: profile.referenceCheck },
                        ].map(c => (
                          <span key={c.label} className={`text-[10px] px-2 py-0.5 rounded-full border ${c.active ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-white/25 border-white/10 bg-white/5"}`}>
                            {c.active ? "✓ " : "✕ "}{c.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Screening checklist */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Application Process Checklist</div>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { step: "1. Application", items: ["Collect completed rental application from all adults 18+", "Verify identity with government-issued ID", "Collect non-refundable application fee ($35–75)"] },
                  { step: "2. Income Verification", items: ["2 months of recent pay stubs", "Employer verification or offer letter", "Last 2 years tax returns (self-employed)"] },
                  { step: "3. Credit & Background", items: ["Run credit check via TransUnion/Equifax/Experian", "Criminal background check (use RentPrep, Checkr, or Buildium)", "National eviction database search"] },
                  { step: "4. Rental History", items: ["Contact previous 2 landlords directly", "Verify lease start/end dates and reason for leaving", "Confirm rent was paid on time and property was maintained"] },
                ].map(s => (
                  <div key={s.step} className="bg-white/[0.02] rounded-xl p-4">
                    <div className="text-[#2E86AB] text-xs font-medium mb-2">{s.step}</div>
                    {s.items.map(item => (
                      <div key={item} className="flex items-start gap-2 text-xs text-white/50 mb-1.5">
                        <span className="text-white/20 shrink-0 mt-0.5">○</span>{item}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
              <span className="text-amber-400 font-medium">Fair Housing Act: </span>
              You cannot discriminate based on race, color, national origin, religion, sex, familial status, or disability (7 protected classes). Never ask about family plans, religion, or citizenship. Apply identical screening criteria to all applicants. Consult a real estate attorney for your state's additional protected classes.
            </div>
          </div>
        )}

        {/* ── VACANCY & TURNOVER ── */}
        {activeTab === "vacancy" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: "Market Vacancy Rate", value: `${report.vacancyAnalysis.marketVacancyRate}%`, sub: report.vacancyAnalysis.riskLevel + " risk", color: VACANCY_STYLE[report.vacancyAnalysis.riskLevel] },
                { label: "Avg Days to Lease", value: `${report.vacancyAnalysis.avgDaysToLease} days`, sub: "at market rent", color: "text-[#2E86AB]" },
                { label: "Annual Vacancy Loss", value: fmt(report.vacancyAnalysis.annualVacancyLoss), sub: "at market vacancy rate", color: "text-amber-400" },
                { label: "Turnover Cost", value: fmt(report.vacancyAnalysis.turnoverCost), sub: "per tenant change", color: "text-red-400" },
                { label: "Avg Tenancy Length", value: `${report.vacancyAnalysis.turnoverFrequencyYears} yrs`, sub: "local market average", color: "text-white" },
                { label: "Annualized Turnover Cost", value: fmt(report.vacancyAnalysis.annualizedTurnoverCost), sub: "per year on avg", color: "text-amber-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
                  <div className={`text-2xl font-bold mb-0.5 ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-xs">{s.label}</div>
                  <div className="text-white/20 text-[10px] mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>

            {/* True cost of vacancy */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">True Cost of Vacancy (Per Turnover Event)</div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  {[
                    { item: `Lost rent (${report.vacancyAnalysis.avgDaysToLease} days at market rent)`, cost: Math.round((report.vacancyAnalysis.avgDaysToLease / 30) * report.marketRent) },
                    { item: "Cleaning & professional deep clean", cost: 350 },
                    { item: "Paint touch-up or full repaint", cost: 800 },
                    { item: "Carpet cleaning / flooring repair", cost: 400 },
                    { item: "Minor repairs & patch work", cost: 500 },
                    { item: "Listing photos & marketing", cost: 200 },
                    { item: "Tenant screening costs", cost: 75 },
                  ].map(r => (
                    <div key={r.item} className="flex justify-between text-xs">
                      <span className="text-white/50">{r.item}</span>
                      <span className="text-white/70">{fmt(r.cost)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-semibold pt-2 border-t border-white/10">
                    <span className="text-white/70">Total Turnover Cost</span>
                    <span className="text-red-400">{fmt(report.vacancyAnalysis.turnoverCost)}</span>
                  </div>
                </div>
                <div className="bg-white/[0.03] rounded-xl p-4 border border-white/5">
                  <div className="text-xs text-white/40 mb-3">Retention Math</div>
                  <p className="text-white/60 text-xs leading-relaxed mb-3">
                    Offering a good tenant a <span className="text-white">3% rent increase</span> (${Math.round(report.marketRent * 0.03)}/mo) instead of market rate upon renewal costs:
                  </p>
                  <div className="text-xl font-bold text-amber-400 mb-1">{fmt(Math.round(report.marketRent * 0.03) * 12)}<span className="text-white/30 text-xs font-normal">/yr discount</span></div>
                  <p className="text-white/40 text-xs mb-3">vs. turnover cost of <span className="text-red-400">{fmt(report.vacancyAnalysis.turnoverCost)}</span></p>
                  <div className={`text-sm font-semibold ${report.vacancyAnalysis.turnoverCost > Math.round(report.marketRent * 0.03) * 12 ? "text-emerald-400" : "text-amber-400"}`}>
                    {report.vacancyAnalysis.turnoverCost > Math.round(report.marketRent * 0.03) * 12
                      ? `Retaining at below-market saves ${fmt(report.vacancyAnalysis.turnoverCost - Math.round(report.marketRent * 0.03) * 12)}`
                      : "Higher rent increase justified if you can backfill quickly"}
                  </div>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Vacancy Reduction Playbook</div>
              <div className="space-y-3">
                {report.vacancyAnalysis.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <div className="w-6 h-6 rounded-full bg-[#2E86AB]/20 text-[#2E86AB] text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">{i + 1}</div>
                    <span className="text-white/60 leading-relaxed">{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 10-YEAR GROWTH ── */}
        {activeTab === "growth" && (
          <div className="space-y-5">
            {/* SVG chart */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">10-Year Rent Growth Projection</div>
              <div className="text-white/25 text-xs mb-4">
                Based on {property.state} market avg annual growth rate
              </div>

              {(() => {
                const w = 560;
                const h = 160;
                const pad = { l: 50, r: 20, t: 10, b: 30 };
                const data = report.rentGrowth;
                const maxNOI = Math.max(...data.map(d => d.noi));
                const minNOI = Math.min(...data.map(d => d.noi));
                const maxRent = Math.max(...data.map(d => d.annualRent));

                const xScale = (i: number) => pad.l + (i / (data.length - 1)) * (w - pad.l - pad.r);
                const yScaleRent = (v: number) => pad.t + (1 - (v / maxRent)) * (h - pad.t - pad.b);
                const yScaleNOI = (v: number) => pad.t + (1 - ((v - minNOI) / (maxNOI - minNOI || 1))) * (h - pad.t - pad.b);

                const rentPath = data.map((d, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScaleRent(d.annualRent).toFixed(1)}`).join(" ");
                const noiPath = data.map((d, i) => `${i === 0 ? "M" : "L"}${xScale(i).toFixed(1)},${yScaleNOI(d.noi).toFixed(1)}`).join(" ");

                return (
                  <div className="overflow-x-auto">
                    <svg viewBox={`0 0 ${w} ${h + 20}`} className="w-full" style={{ minWidth: 320 }}>
                      {/* Grid */}
                      {[0.25, 0.5, 0.75, 1].map(p => (
                        <line key={p} x1={pad.l} x2={w - pad.r}
                          y1={pad.t + (1 - p) * (h - pad.t - pad.b)}
                          y2={pad.t + (1 - p) * (h - pad.t - pad.b)}
                          stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                      ))}
                      {/* Rent line */}
                      <path d={rentPath} fill="none" stroke="#2E86AB" strokeWidth="2" strokeLinejoin="round" />
                      {/* NOI line */}
                      <path d={noiPath} fill="none" stroke="#10b981" strokeWidth="2" strokeLinejoin="round" strokeDasharray="4 2" />
                      {/* Dots */}
                      {data.map((d, i) => (
                        <g key={i}>
                          <circle cx={xScale(i)} cy={yScaleRent(d.annualRent)} r="3" fill="#2E86AB" />
                          <circle cx={xScale(i)} cy={yScaleNOI(d.noi)} r="3" fill="#10b981" />
                        </g>
                      ))}
                      {/* X labels */}
                      {data.filter((_, i) => i % 2 === 0 || i === data.length - 1).map((d, i, arr) => {
                        const idx = report.rentGrowth.findIndex(r => r.year === d.year);
                        return (
                          <text key={d.year} x={xScale(idx)} y={h + 15} textAnchor="middle" fill="rgba(255,255,255,0.25)" fontSize="9">
                            Yr {d.year}
                          </text>
                        );
                      })}
                      {/* Legend */}
                      <g>
                        <line x1={pad.l} y1={h + 22} x2={pad.l + 16} y2={h + 22} stroke="#2E86AB" strokeWidth="2" />
                        <text x={pad.l + 20} y={h + 26} fill="rgba(255,255,255,0.4)" fontSize="9">Annual Rent</text>
                        <line x1={pad.l + 80} y1={h + 22} x2={pad.l + 96} y2={h + 22} stroke="#10b981" strokeWidth="2" strokeDasharray="4 2" />
                        <text x={pad.l + 100} y={h + 26} fill="rgba(255,255,255,0.4)" fontSize="9">NOI</text>
                      </g>
                    </svg>
                  </div>
                );
              })()}
            </div>

            {/* Table */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Year-by-Year Detail</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Year", "Monthly Rent", "Annual Rent", "Rent Growth", "NOI", "NOI Yield"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.rentGrowth.map(row => (
                      <tr key={row.year} className={`border-b border-white/[0.03] hover:bg-white/[0.02] ${row.year === 1 ? "bg-[#2E86AB]/5" : ""}`}>
                        <td className="px-4 py-2.5 text-white/50 text-xs">{row.year === 1 ? "Year 1 ★" : `Year ${row.year}`}</td>
                        <td className="px-4 py-2.5 text-[#2E86AB] font-medium text-xs">${row.rent.toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-white text-xs">{fmtK(row.annualRent)}</td>
                        <td className="px-4 py-2.5 text-xs">
                          {row.cumulativeGrowth > 0
                            ? <span className="text-emerald-400">+{row.cumulativeGrowth}%</span>
                            : <span className="text-white/40">—</span>}
                        </td>
                        <td className="px-4 py-2.5 text-xs">
                          <span className={row.noi > 0 ? "text-emerald-400" : "text-red-400"}>{fmtK(row.noi)}</span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-white/50">
                          {((row.noi / property.price) * 100).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 text-[10px] text-white/20 border-t border-white/5">
                ★ = current period. Rent growth based on {property.state} historical market average. Expenses projected at 2.5% annual increase.
              </div>
            </div>
          </div>
        )}

        {/* ── PROPERTY MANAGEMENT ── */}
        {activeTab === "management" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {report.pmOptions.map(pm => (
                <div key={pm.name} className={`bg-white/[0.02] border rounded-2xl p-5 transition-all ${pm.name === "Full-Service Property Manager" ? "border-[#2E86AB]/15" : "border-white/5"}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-white font-semibold text-base">{pm.name}</h3>
                      <div className="text-white/40 text-xs mt-0.5">{pm.fee}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-2xl font-bold ${pm.monthlyFee > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                        {pm.monthlyFee > 0 ? `-${fmt(pm.monthlyFee)}/mo` : "$0/mo"}
                      </div>
                      <div className="text-white/25 text-[10px]">{pm.feePct > 0 ? `${pm.feePct}% of rent` : "no monthly fee"}</div>
                    </div>
                  </div>

                  <div className="text-xs text-white/30 mb-2">Lease-up fee: <span className="text-white/50">{pm.leaseUpFee}</span></div>

                  <div className="flex gap-2 flex-wrap mb-4">
                    {[
                      { label: "Maintenance", active: pm.maintenanceMgmt },
                      { label: "Screening", active: pm.tenantScreening },
                      { label: "Online Portal", active: pm.onlinePortal },
                    ].map(f => (
                      <span key={f.label} className={`text-[10px] px-2 py-0.5 rounded-full border ${f.active ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-white/25 border-white/8 bg-white/5"}`}>
                        {f.active ? "✓ " : "✕ "}{f.label}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-white/25 mb-1.5">Pros</div>
                      {pm.pros.map(p => <div key={p} className="flex items-start gap-1.5 text-emerald-400/70 mb-1.5"><span className="shrink-0">✓</span><span className="text-white/50">{p}</span></div>)}
                    </div>
                    <div>
                      <div className="text-white/25 mb-1.5">Cons</div>
                      {pm.cons.map(c => <div key={c} className="flex items-start gap-1.5 text-red-400/60 mb-1.5"><span className="shrink-0">✕</span><span className="text-white/50">{c}</span></div>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cost comparison */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Annual Cost Impact on NOI</div>
              <div className="space-y-3">
                {report.pmOptions.map(pm => {
                  const pmCost = pm.monthlyFee * 12;
                  const effectiveNOI = report.noi - pmCost + (report.expenses.find(e => e.category.includes("Management"))?.annual ?? 0);
                  const barPct = Math.max(10, Math.round((effectiveNOI / report.noi) * 80));
                  return (
                    <div key={pm.name}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/60">{pm.name}</span>
                        <span className={effectiveNOI > 0 ? "text-emerald-400" : "text-red-400"}>{fmtK(effectiveNOI)} NOI</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                        <div className="h-full bg-[#2E86AB]/60 rounded-full" style={{ width: `${barPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 text-[10px] text-white/20 border-t border-white/5 pt-3">NOI after PM cost, using property's existing PM expense budget as baseline. DIY adds back the 9% management fee.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
