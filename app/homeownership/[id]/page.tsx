"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateHomeOwnershipReport, type MaintenanceCategory } from "@/lib/homeownership";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }
function pct(n: number) { return `${n > 0 ? "+" : ""}${n}%`; }

const CATEGORY_ICON: Record<MaintenanceCategory, string> = {
  HVAC: "🌡️", Plumbing: "🔧", Electrical: "⚡", Exterior: "🏠",
  Interior: "🛋️", Landscaping: "🌿", Safety: "🛡️", Appliances: "🍳",
};

const URGENCY_COLOR: Record<string, string> = {
  Critical: "text-red-400 border-red-500/30 bg-red-500/10",
  High: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Medium: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Low: "text-white/35 border-white/10 bg-white/5",
};

const TRADE_ICON: Record<string, string> = {
  HVAC: "🌡️", Plumber: "🔧", Electrician: "⚡", Roofer: "🏠",
  "General Contractor": "🔨", Landscaper: "🌿", Painter: "🎨", "Pest Control": "🐛",
};

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function HomeOwnershipDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"equity" | "maintenance" | "contractors" | "value">("equity");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth()); // 0-indexed
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<MaintenanceCategory | "All">("All");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏠</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/homeownership" className="text-[#2E86AB] hover:underline">← Back</Link>
        </div>
      </div>
    );
  }

  const report = generateHomeOwnershipReport(property);
  const { equity, homeValue, maintenanceCalendar, allTasks, contractors, stats } = report;

  const tabs = [
    { id: "equity", label: "Equity Dashboard" },
    { id: "maintenance", label: "Maintenance AI" },
    { id: "contractors", label: "Contractor Roster" },
    { id: "value", label: "Home Value" },
  ] as const;

  const monthTasks = maintenanceCalendar[selectedMonth].tasks.filter(t =>
    filterCategory === "All" || t.category === filterCategory
  );

  const categories = Array.from(new Set(allTasks.map(t => t.category))) as MaintenanceCategory[];

  // SVG equity bar dimensions
  const barMax = equity.projections[equity.projections.length - 1].value;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/homeownership" className="text-white/40 text-sm hover:text-white/70 transition-colors">← All Properties</Link>
          <div className="ml-auto flex gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full border text-emerald-400 border-emerald-500/30 bg-emerald-500/10 font-medium">
              {equity.equityPct}% LTV Coverage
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
              <div className="relative z-10 text-white font-bold text-xl">{fmtK(property.price)}</div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · Built {property.yearBuilt} · {2025 - property.yearBuilt} years old</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Current Equity", value: fmtK(equity.equity), color: "text-emerald-400" },
                  { label: "Value Gain", value: `+${fmtK(equity.appreciation)}`, color: "text-[#2E86AB]" },
                  { label: "LivIn Estimate", value: fmtK(homeValue.livInEstimate), color: "text-white" },
                  { label: "Annual Maintenance", value: fmtK(stats.totalMaintenanceBudget), color: "text-amber-400" },
                ].map(s => (
                  <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
                    <div className={`text-lg font-bold mb-0.5 ${s.color}`}>{s.value}</div>
                    <div className="text-white/35 text-[10px]">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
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

        {/* ── EQUITY TAB ── */}
        {activeTab === "equity" && (
          <div className="space-y-5">
            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Equity", value: fmtK(equity.equity), sub: `${equity.equityPct}% of home value`, color: "text-emerald-400" },
                { label: "Appreciation", value: `+${fmtK(equity.appreciation)}`, sub: pct(equity.appreciationPct) + " since purchase", color: "text-[#2E86AB]" },
                { label: "Loan Balance", value: fmtK(equity.loanBalance), sub: `LTV: ${equity.ltvRatio}%`, color: "text-white" },
                { label: "Monthly Principal", value: fmt(equity.monthlyPrincipal), sub: "equity built each payment", color: "text-amber-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                  <div className={`text-2xl font-bold mb-1 ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-xs">{s.label}</div>
                  <div className="text-white/40 text-xs mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Equity bar + projections */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-5">Equity Stack</div>
                {/* SVG stacked bar */}
                <svg viewBox="0 0 280 160" className="w-full mb-4">
                  {/* Loan balance */}
                  <rect x="40" y="20" width="80" height={Math.round((equity.loanBalance / equity.currentEstimatedValue) * 120)} rx="4"
                    fill="#1E3A5F" />
                  {/* Equity */}
                  <rect x="40" y={20 + Math.round((equity.loanBalance / equity.currentEstimatedValue) * 120)} width="80"
                    height={Math.round((equity.equity / equity.currentEstimatedValue) * 120)} rx="4" fill="#2E86AB" />
                  {/* Labels */}
                  <text x="135" y="36" fill="rgba(255,255,255,0.5)" fontSize="9">Loan Balance</text>
                  <text x="135" y="49" fill="white" fontSize="11" fontWeight="bold">{fmtK(equity.loanBalance)}</text>
                  <text x="135" y="90" fill="rgba(255,255,255,0.5)" fontSize="9">Your Equity</text>
                  <text x="135" y="103" fill="#2E86AB" fontSize="11" fontWeight="bold">{fmtK(equity.equity)}</text>
                  <text x="135" y="116" fill="rgba(255,255,255,0.3)" fontSize="8">{equity.equityPct}% of value</text>
                  <text x="40" y="155" fill="rgba(255,255,255,0.3)" fontSize="8">Total: {fmtK(equity.currentEstimatedValue)}</text>
                </svg>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/50">Purchased</span><span className="text-white">{fmtK(equity.purchasePrice)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/50">Current Est. Value</span><span className="text-emerald-400">{fmtK(equity.currentEstimatedValue)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-white/50">Annual Appreciation</span><span className="text-[#2E86AB]">{equity.annualAppreciation}%/yr</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-white/50">Equity Built / Month</span><span className="text-amber-400">{fmt(equity.monthlyPrincipal)} principal + appreciation</span>
                  </div>
                </div>
              </div>

              {/* Projections */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-5">Equity Projections</div>
                {/* Simple bar chart */}
                <div className="space-y-4 mb-4">
                  {[{ year: "Now", value: equity.currentEstimatedValue, eq: equity.equity, lb: equity.loanBalance }, ...equity.projections.map(p => ({ year: String(p.year), value: p.value, eq: p.equity, lb: p.loanBalance }))].map(row => (
                    <div key={row.year}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/50 w-10">{row.year}</span>
                        <span className="text-white/30 text-[10px]">Value: {fmtK(row.value)} · Equity: <span className="text-emerald-400">{fmtK(row.eq)}</span></span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden flex">
                        <div className="h-full bg-[#1E3A5F] rounded-l-full" style={{ width: `${(row.lb / barMax) * 100}%` }} />
                        <div className="h-full bg-[#2E86AB]" style={{ width: `${(row.eq / barMax) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-4 text-[10px]">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-[#1E3A5F]" /><span className="text-white/40">Loan Balance</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-[#2E86AB]" /><span className="text-white/40">Equity</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── MAINTENANCE TAB ── */}
        {activeTab === "maintenance" && (
          <div className="grid md:grid-cols-4 gap-5">
            {/* Month selector + filters */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                <div className="text-[10px] text-white/30 uppercase tracking-widest mb-3">Month</div>
                <div className="grid grid-cols-3 gap-1">
                  {MONTH_SHORT.map((m, i) => (
                    <button key={m} onClick={() => setSelectedMonth(i)}
                      className={`text-xs py-1.5 rounded-lg transition-all ${selectedMonth === i ? "bg-[#2E86AB] text-white font-medium" : "text-white/40 hover:text-white/70 hover:bg-white/5"}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                <div className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Category</div>
                <div className="space-y-1">
                  <button onClick={() => setFilterCategory("All")}
                    className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterCategory === "All" ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                    All Categories
                  </button>
                  {categories.map(cat => (
                    <button key={cat} onClick={() => setFilterCategory(cat)}
                      className={`w-full text-left text-xs px-2.5 py-1.5 rounded-lg transition-all ${filterCategory === cat ? "bg-[#2E86AB]/20 text-[#2E86AB]" : "text-white/40 hover:text-white/70"}`}>
                      {CATEGORY_ICON[cat]} {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Annual cost by month */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                <div className="text-[10px] text-white/30 uppercase tracking-widest mb-3">Annual Cost Heat Map</div>
                <div className="space-y-1">
                  {maintenanceCalendar.map((m, i) => {
                    const maxCost = Math.max(...maintenanceCalendar.map(mm => mm.estimatedCost), 1);
                    return (
                      <button key={m.month} onClick={() => setSelectedMonth(i)}
                        className={`w-full flex items-center gap-2 text-[10px] py-1 px-1 rounded transition-all ${selectedMonth === i ? "bg-[#2E86AB]/15" : "hover:bg-white/5"}`}>
                        <span className="text-white/30 w-7 shrink-0">{MONTH_SHORT[i]}</span>
                        <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                          <div className="h-full rounded-full bg-[#2E86AB]" style={{ width: `${(m.estimatedCost / maxCost) * 100}%` }} />
                        </div>
                        <span className="text-white/30 w-10 text-right shrink-0">${m.estimatedCost}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Task list */}
            <div className="md:col-span-3">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold text-white">{maintenanceCalendar[selectedMonth].month}</div>
                <div className="flex gap-2 text-xs">
                  <span className="text-white/40">{monthTasks.length} tasks</span>
                  <span className="text-white/20">·</span>
                  <span className="text-white/40">{fmt(maintenanceCalendar[selectedMonth].estimatedCost)} est. cost</span>
                </div>
              </div>

              {monthTasks.length === 0 ? (
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-10 text-center">
                  <div className="text-3xl mb-2">✓</div>
                  <div className="text-white/40 text-sm">No scheduled maintenance this month</div>
                  <div className="text-white/25 text-xs mt-1">Enjoy the break — it's a good time to do a visual walkthrough.</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {monthTasks.map(task => {
                    const done = completedTasks.has(task.id);
                    return (
                      <div key={task.id} className={`p-4 rounded-xl border transition-all ${done ? "opacity-50 bg-white/[0.01] border-white/[0.03]" : "bg-white/[0.02] border-white/5 hover:border-white/10"}`}>
                        <div className="flex items-start gap-3">
                          <button onClick={() => setCompletedTasks(prev => {
                            const next = new Set(prev);
                            done ? next.delete(task.id) : next.add(task.id);
                            return next;
                          })} className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${done ? "border-emerald-400 bg-emerald-400" : "border-white/20 hover:border-white/40"}`}>
                            {done && <span className="text-black text-[9px] font-bold">✓</span>}
                          </button>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-sm">{CATEGORY_ICON[task.category]}</span>
                              <span className={`text-sm font-medium ${done ? "line-through text-white/30" : "text-white"}`}>{task.title}</span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${URGENCY_COLOR[task.urgencyIfSkipped]}`}>
                                {task.urgencyIfSkipped} if skipped
                              </span>
                              {task.diyFriendly && <span className="text-[10px] text-emerald-400/60">DIY ✓</span>}
                            </div>
                            <p className={`text-xs leading-relaxed mb-2 ${done ? "text-white/20" : "text-white/45"}`}>{task.description}</p>
                            {!done && task.tip && (
                              <div className="flex items-start gap-1.5 text-[10px] text-amber-400/70">
                                <span className="shrink-0">💡</span><span>{task.tip}</span>
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            {task.estimatedCost > 0 && <div className="text-white font-semibold text-sm">{fmt(task.estimatedCost)}</div>}
                            <div className="text-white/25 text-[10px]">{task.frequency}</div>
                            {task.estimatedMinutes > 0 && (
                              <div className="text-white/20 text-[10px]">{task.estimatedMinutes >= 60 ? `${Math.round(task.estimatedMinutes / 60)}h` : `${task.estimatedMinutes}m`}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── CONTRACTORS TAB ── */}
        {activeTab === "contractors" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "On Your Roster", value: contractors.length },
                { label: "LivIn Vetted", value: contractors.filter(c => c.vetted).length, color: "text-emerald-400" },
                { label: "Avg Response", value: Math.round(contractors.reduce((s, c) => s + c.avgResponseHours, 0) / contractors.length) + "h", color: "text-[#2E86AB]" },
                { label: "Avg Rating", value: (contractors.reduce((s, c) => s + c.rating, 0) / contractors.length).toFixed(1) + "★", color: "text-amber-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <div className={`text-2xl font-bold mb-0.5 ${s.color || "text-white"}`}>{s.value}</div>
                  <div className="text-white/35 text-xs">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {contractors.map(c => (
                <div key={c.id} className={`bg-white/[0.02] border rounded-2xl p-5 ${c.vetted ? "border-white/8" : "border-white/5"}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{TRADE_ICON[c.trade]}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">{c.name}</span>
                          {c.vetted && <span className="text-[10px] text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">✓ LivIn Vetted</span>}
                        </div>
                        <div className="text-white/40 text-xs">{c.trade} · {c.yearsInBusiness} yrs in business</div>
                      </div>
                    </div>
                    <span className="text-white/50 text-sm shrink-0">{c.priceRange}</span>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className={`w-2.5 h-2.5 rounded-sm ${i < Math.round(c.rating) ? "bg-amber-400" : "bg-white/10"}`} />
                      ))}
                    </div>
                    <span className="text-xs text-white/50">{c.rating} · {c.reviewCount.toLocaleString()} reviews</span>
                    <span className="text-white/20 text-xs">·</span>
                    <span className="text-xs text-white/40">{c.avgResponseHours}h response</span>
                  </div>

                  {/* Credentials */}
                  <div className="flex gap-2 flex-wrap mb-3">
                    {c.licensed && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Licensed</span>}
                    {c.insured && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Insured</span>}
                    {c.backgroundChecked && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Background Checked</span>}
                  </div>

                  <div className="flex gap-1 flex-wrap mb-3">
                    {c.specialties.map(s => (
                      <span key={s} className="text-[10px] text-white/40 border border-white/10 bg-white/5 px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white/25">Last job nearby: {c.lastJobInArea}</span>
                    <button className="text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 hover:bg-[#2E86AB]/20 px-3 py-1.5 rounded-lg text-xs transition-colors">
                      Request Quote
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-amber-300/80 leading-relaxed">
              <span className="font-medium text-amber-400">Vetting standard: </span>
              LivIn Vetted contractors have verified license, current general liability insurance (≥$1M), background check on all crew, and a minimum 4.5 star rating across 100+ reviews. Always get 3 quotes for jobs over $500.
            </div>
          </div>
        )}

        {/* ── HOME VALUE TAB ── */}
        {activeTab === "value" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              {/* Big estimate */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">LivIn Estimated Value™</div>
                <div className="text-5xl font-bold text-white mb-2">{fmtK(homeValue.livInEstimate)}</div>
                <div className="text-white/35 text-xs mb-4">Confidence range: {fmtK(homeValue.confidenceRange.low)} – {fmtK(homeValue.confidenceRange.high)} · Updated {homeValue.lastUpdated}</div>

                {/* vs Zestimate / Redfin */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {[
                    { label: "vs Zestimate", delta: homeValue.vsZestimate },
                    { label: "vs Redfin Est.", delta: homeValue.vsRedfin },
                  ].map(v => (
                    <div key={v.label} className="bg-white/[0.03] rounded-xl p-3">
                      <div className={`text-lg font-bold ${v.delta > 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {v.delta > 0 ? "+" : ""}{fmtK(Math.abs(v.delta))}
                      </div>
                      <div className="text-white/35 text-[10px]">{v.label}</div>
                    </div>
                  ))}
                </div>

                <div className={`text-xs px-3 py-2 rounded-lg border ${homeValue.marketTrend === "Rising" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : homeValue.marketTrend === "Declining" ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-white/50 border-white/10 bg-white/5"}`}>
                  {homeValue.marketTrend === "Rising" ? "↑" : homeValue.marketTrend === "Declining" ? "↓" : "→"} {homeValue.marketTrend} market · {homeValue.appreciationRate}% annual appreciation
                </div>
              </div>

              {/* Adjustments */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Value Adjustments from Comps</div>
                <div className="text-xs text-white/30 mb-3">Base comp value: {fmtK(equity.currentEstimatedValue)}</div>
                {homeValue.adjustments.map((a, i) => (
                  <div key={i} className="flex items-start justify-between gap-3 py-2.5 border-b border-white/[0.04] last:border-0">
                    <div>
                      <div className="text-white/70 text-xs font-medium">{a.label}</div>
                      <div className="text-white/30 text-[10px]">{a.reason}</div>
                    </div>
                    <span className={`font-semibold text-sm shrink-0 ${a.amount > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {a.amount > 0 ? "+" : ""}{fmt(Math.abs(a.amount))}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-3 font-semibold text-sm">
                  <span className="text-white/60">LivIn Estimate</span>
                  <span className="text-white">{fmtK(homeValue.livInEstimate)}</span>
                </div>
              </div>
            </div>

            {/* Insights + comps */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">AI Insights</div>
                <div className="space-y-3">
                  {homeValue.insights.map((insight, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="text-[#2E86AB] shrink-0 mt-0.5">✦</span>
                      <p className="text-white/60 text-sm leading-relaxed">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Comparable Sales Summary</div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Comps Used</span>
                    <span className="text-white">{homeValue.comparablesSummary.compsUsed} sales in last 90 days</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Avg Sold Price</span>
                    <span className="text-white">{fmtK(homeValue.comparablesSummary.avgSoldPrice)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-white/50">Median Sold Price</span>
                    <span className="text-white">{fmtK(homeValue.comparablesSummary.medianSoldPrice)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-xs text-white/45 leading-relaxed">
                <span className="text-white/60 font-medium">Methodology: </span>
                LivIn's estimate combines comp-adjusted market value with 6 proprietary factors: school district quality, walkability, crime index, flood risk, HOA amenity value, and investor cap rate demand. Updated monthly. Not a licensed appraisal.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
