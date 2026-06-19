"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateClosingTimeline, type MilestoneStatus } from "@/lib/closing";

function fmt(n: number) { return `$${Math.abs(n).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const STATUS_STYLE: Record<MilestoneStatus, string> = {
  Completed: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "In Progress": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Upcoming: "text-white/30 border-white/10 bg-white/5",
  Blocked: "text-red-400 border-red-500/30 bg-red-500/10",
};

const STATUS_DOT: Record<MilestoneStatus, string> = {
  Completed: "bg-emerald-400",
  "In Progress": "bg-[#2E86AB] animate-pulse",
  Upcoming: "bg-white/15",
  Blocked: "bg-red-400",
};

const OWNER_COLOR: Record<string, string> = {
  Buyer: "text-[#2E86AB]",
  Lender: "text-amber-400",
  Title: "text-purple-400",
  Agent: "text-emerald-400",
  Seller: "text-red-300",
};

const TOLERANCE_STYLE: Record<string, string> = {
  Zero: "text-red-400 border-red-500/30 bg-red-500/10",
  "10%": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "Can Change": "text-white/40 border-white/10 bg-white/5",
};

export default function ClosingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"timeline" | "ratelock" | "fees" | "respa" | "cashclose">("timeline");
  const [simDay, setSimDay] = useState(18);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏦</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/closing" className="text-[#2E86AB] hover:underline">← Back</Link>
        </div>
      </div>
    );
  }

  const timeline = generateClosingTimeline(property, simDay);
  const completedCount = timeline.milestones.filter(m => m.status === "Completed").length;
  const progress = Math.round((completedCount / timeline.milestones.length) * 100);
  const daysLeft = timeline.projectedCloseDay - simDay;
  const inProgress = timeline.milestones.find(m => m.status === "In Progress");

  const tabs = [
    { id: "timeline", label: "Closing Timeline" },
    { id: "ratelock", label: "Rate Lock" },
    { id: "fees", label: "Loan Estimate" },
    { id: "respa", label: "RESPA Compliance" },
    { id: "cashclose", label: "Cash to Close" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/closing" className="text-white/40 text-sm hover:text-white/70 transition-colors">← All Properties</Link>
          <div className="ml-auto flex gap-2 items-center">
            <span className="text-white/30 text-xs hidden md:block">Simulate day:</span>
            <input type="range" min={0} max={30} value={simDay} onChange={e => setSimDay(+e.target.value)}
              className="w-28 h-1.5 rounded-full appearance-none bg-white/10 accent-[#2E86AB] cursor-pointer hidden md:block" />
            <span className="text-xs text-[#2E86AB] font-mono">Day {simDay}</span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Property header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-48 rounded-xl shrink-0 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative z-10 text-white font-bold text-xl">{fmtK(property.price)}</div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-3">{property.city}, {property.state} · {property.type}</p>
              <div className="flex flex-wrap gap-3 text-sm mb-3">
                <span className="text-white/60">Loan: {fmtK(timeline.loanAmount)} ({Math.round(timeline.downPaymentPct * 100)}% down)</span>
                <span className="text-white/30">·</span>
                <span className="text-white/60">Rate: {timeline.rateLock.rate}% ({timeline.rateLock.apr}% APR)</span>
              </div>
              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/50">{completedCount} of {timeline.milestones.length} milestones complete</span>
                  <span className="text-white font-medium">{progress}%</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#2E86AB] to-emerald-400 transition-all duration-500" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </div>

            {/* KPI cards */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className={`text-xl font-bold ${daysLeft <= 5 ? "text-emerald-400" : daysLeft <= 10 ? "text-amber-400" : "text-white"}`}>{daysLeft}d</div>
                <div className="text-white/35 text-[10px] mt-0.5">To Close</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{fmtK(timeline.cashToClose)}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Cash to Close</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-[#2E86AB]">{timeline.rateLock.rate}%</div>
                <div className="text-white/35 text-[10px] mt-0.5">Locked Rate</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{timeline.rateLock.expiresDay - simDay}d</div>
                <div className="text-white/35 text-[10px] mt-0.5">Lock Expires</div>
              </div>
            </div>
          </div>

          {/* Current status banner */}
          {inProgress && (
            <div className="mt-4 p-3 bg-[#2E86AB]/10 border border-[#2E86AB]/25 rounded-xl flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-[#2E86AB] animate-pulse shrink-0" />
              <div className="text-sm">
                <span className="text-[#2E86AB] font-medium">Now: </span>
                <span className="text-white/70">{inProgress.label} — {inProgress.description}</span>
              </div>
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

        {/* ── TIMELINE TAB ── */}
        {activeTab === "timeline" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2">
              <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-[18px] top-4 bottom-4 w-px bg-white/8" />

                <div className="space-y-2">
                  {timeline.milestones.map((m, i) => (
                    <div key={m.id} className={`relative flex gap-4 p-4 rounded-xl border transition-all ${
                      m.status === "In Progress" ? "bg-[#2E86AB]/8 border-[#2E86AB]/25" :
                      m.status === "Completed" ? "bg-white/[0.015] border-white/5" :
                      "bg-white/[0.01] border-white/[0.03] opacity-60"
                    }`}>
                      {/* Dot */}
                      <div className="shrink-0 z-10 mt-0.5">
                        <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          m.status === "Completed" ? "border-emerald-400 bg-emerald-400" :
                          m.status === "In Progress" ? "border-[#2E86AB] bg-[#2E86AB]" :
                          "border-white/15 bg-transparent"
                        }`}>
                          {m.status === "Completed" && <span className="text-black text-[8px] font-bold">✓</span>}
                          {m.status === "In Progress" && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 flex-wrap mb-1">
                          <span className={`text-sm font-medium ${m.status === "Upcoming" ? "text-white/40" : "text-white"}`}>{m.label}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${STATUS_STYLE[m.status]}`}>{m.status}</span>
                          <span className={`text-[10px] ${OWNER_COLOR[m.owner]}`}>{m.owner}</span>
                        </div>
                        <p className={`text-xs leading-relaxed ${m.status === "Upcoming" ? "text-white/25" : "text-white/50"}`}>{m.description}</p>
                        {m.respaRequirement && (
                          <div className="mt-1.5 flex items-start gap-1.5 text-[10px] text-amber-400/70">
                            <span className="shrink-0">⚖</span><span>{m.respaRequirement}</span>
                          </div>
                        )}
                        {m.blockers && m.blockers.map((b, bi) => (
                          <div key={bi} className="mt-1.5 flex items-start gap-1.5 text-[10px] text-red-400/70">
                            <span className="shrink-0">⚠</span><span>{b}</span>
                          </div>
                        ))}
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-[10px] text-white/25 font-mono">Day {m.day}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Owner Legend</div>
                {Object.entries(OWNER_COLOR).map(([owner, color]) => (
                  <div key={owner} className="flex items-center gap-2 mb-2 text-sm">
                    <div className={`w-2 h-2 rounded-full ${color.replace("text-", "bg-")}`} />
                    <span className={color}>{owner}</span>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Key Dates</div>
                {[
                  { label: "Appraisal complete", day: 17 },
                  { label: "Underwriting decision", day: 22 },
                  { label: "Clear to Close", day: 25 },
                  { label: "CD issued (3-day clock)", day: 25 },
                  { label: "Final walkthrough", day: 28 },
                  { label: "CLOSING DAY", day: 30 },
                ].map(k => (
                  <div key={k.label} className={`flex justify-between py-2 border-b border-white/[0.04] last:border-0 text-xs ${k.day === 30 ? "text-[#2E86AB] font-semibold" : simDay >= k.day ? "text-white/40 line-through" : "text-white/60"}`}>
                    <span>{k.label}</span>
                    <span className="font-mono">Day {k.day}</span>
                  </div>
                ))}
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 text-xs text-white/50 leading-relaxed">
                <span className="text-white/30 block mb-1">Simulator</span>
                Use the Day slider in the nav bar to simulate where you are in the closing process and see milestones update in real time.
              </div>
            </div>
          </div>
        )}

        {/* ── RATE LOCK TAB ── */}
        {activeTab === "ratelock" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              {/* Lock status */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-5">Rate Lock Status</div>
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div>
                    <div className="text-4xl font-bold text-[#2E86AB] mb-0.5">{timeline.rateLock.rate}%</div>
                    <div className="text-white/35 text-xs">Locked Interest Rate</div>
                  </div>
                  <div>
                    <div className="text-4xl font-bold text-white mb-0.5">{timeline.rateLock.apr}%</div>
                    <div className="text-white/35 text-xs">APR (includes fees)</div>
                  </div>
                </div>

                {/* Lock expiry bar */}
                <div className="mb-5">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-white/50">Lock period used (Day {simDay} of {timeline.rateLock.lockedDays})</span>
                    <span className={`font-medium ${timeline.rateLock.expiresDay - simDay <= 7 ? "text-red-400" : "text-white"}`}>
                      {timeline.rateLock.expiresDay - simDay} days remaining
                    </span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden">
                    <div className={`h-full rounded-full ${(simDay / timeline.rateLock.lockedDays) > 0.8 ? "bg-red-400" : "bg-[#2E86AB]"}`}
                      style={{ width: `${Math.min(100, (simDay / timeline.rateLock.lockedDays) * 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/20 mt-1">
                    <span>Locked (Day 7)</span>
                    <span>Expires (Day {timeline.rateLock.expiresDay})</span>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Lock Duration</span>
                    <span className="text-white">{timeline.rateLock.lockedDays} days</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Current Market Rate</span>
                    <span className={timeline.rateLock.currentMarketRate > timeline.rateLock.rate ? "text-emerald-400" : "text-red-400"}>
                      {timeline.rateLock.currentMarketRate}%
                      <span className="text-xs ml-1">({timeline.rateLock.currentMarketRate > timeline.rateLock.rate ? "↑ above your lock" : "↓ below your lock"})</span>
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Rate Trend</span>
                    <span className={timeline.rateLock.trend === "Rising" ? "text-red-400" : timeline.rateLock.trend === "Falling" ? "text-emerald-400" : "text-white/60"}>
                      {timeline.rateLock.trend === "Rising" ? "↑" : timeline.rateLock.trend === "Falling" ? "↓" : "→"} {timeline.rateLock.trend}
                    </span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-white/50">Float-Down Option</span>
                    <span className={timeline.rateLock.floatDownAvailable ? "text-emerald-400" : "text-white/30"}>
                      {timeline.rateLock.floatDownAvailable ? "✓ Available" : "Not available"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#2E86AB]/10 border border-[#2E86AB]/25 rounded-xl text-sm text-white/65 leading-relaxed">
                <span className="text-[#2E86AB] font-medium">AI Advice: </span>{timeline.rateLock.advice}
              </div>
            </div>

            <div className="space-y-4">
              {/* Payment impact */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Rate Sensitivity — Monthly Payment</div>
                {[
                  { label: "If rate drops to 6.5%", rate: 6.5 },
                  { label: "Your locked rate", rate: timeline.rateLock.rate, current: true },
                  { label: "Current market rate", rate: timeline.rateLock.currentMarketRate },
                  { label: "If rate rises to 7.5%", rate: 7.5 },
                ].map(s => {
                  const payment = Math.round(timeline.loanAmount * (s.rate / 100 / 12) / (1 - Math.pow(1 + s.rate / 100 / 12, -360)));
                  const diff = payment - Math.round(timeline.loanAmount * (timeline.rateLock.rate / 100 / 12) / (1 - Math.pow(1 + timeline.rateLock.rate / 100 / 12, -360)));
                  return (
                    <div key={s.rate} className={`flex items-center justify-between py-3 border-b border-white/5 last:border-0 ${s.current ? "text-[#2E86AB]" : "text-white/60"}`}>
                      <div>
                        <div className={`text-sm font-medium ${s.current ? "text-[#2E86AB]" : "text-white/70"}`}>{s.rate}% {s.current ? "★" : ""}</div>
                        <div className="text-xs text-white/30">{s.label}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold ${s.current ? "text-[#2E86AB]" : "text-white"}`}>{fmt(payment)}/mo</div>
                        {!s.current && (
                          <div className={`text-xs ${diff < 0 ? "text-emerald-400" : diff > 0 ? "text-red-400" : "text-white/30"}`}>
                            {diff > 0 ? "+" : ""}{fmt(Math.abs(diff))} {diff > 0 ? "more" : "savings"}/mo
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Float-Down Eligibility</div>
                <div className={`text-sm leading-relaxed mb-3 ${timeline.rateLock.floatDownAvailable ? "text-white/65" : "text-white/30"}`}>
                  Float-down allows you to drop to a lower rate if the market falls by ≥0.25% before closing. Typically costs 0.1–0.25% of loan amount.
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between"><span className="text-white/40">Current market rate</span><span>{timeline.rateLock.currentMarketRate}%</span></div>
                  <div className="flex justify-between"><span className="text-white/40">Your locked rate</span><span>{timeline.rateLock.rate}%</span></div>
                  <div className="flex justify-between"><span className="text-white/40">Gap needed to trigger</span><span className={timeline.rateLock.currentMarketRate - timeline.rateLock.rate >= 0.25 ? "text-emerald-400" : "text-white/40"}>0.25%</span></div>
                  <div className="flex justify-between font-medium pt-2 border-t border-white/5">
                    <span className="text-white/60">Float-down eligible</span>
                    <span className={timeline.rateLock.floatDownAvailable ? "text-emerald-400" : "text-white/30"}>
                      {timeline.rateLock.floatDownAvailable ? "Yes — contact lender" : "Not yet eligible"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── LOAN ESTIMATE / FEES TAB ── */}
        {activeTab === "fees" && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Closing Costs", value: fmt(timeline.totalClosingCosts) },
                { label: "Lender Credits", value: `−${fmt(timeline.lenderCredits)}`, color: "text-emerald-400" },
                { label: "Seller Credits", value: `−${fmt(timeline.sellerCredits)}`, color: "text-emerald-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <div className={`text-xl font-bold mb-0.5 ${s.color || "text-white"}`}>{s.value}</div>
                  <div className="text-white/35 text-xs">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <div className="text-xs text-white/40 uppercase tracking-widest">Loan Estimate — Fee Breakdown</div>
                <div className="text-xs text-white/25">RESPA §1026.19(e) tolerance buckets</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Section", "Fee", "Amount", "RESPA Tolerance", "Status"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-3">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {timeline.loanEstimateLines.map((line, i) => (
                      <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-white/30 text-xs font-mono">{line.section}</td>
                        <td className="px-4 py-3 text-white/70 text-xs">{line.label}</td>
                        <td className="px-4 py-3 font-semibold text-white text-xs">{fmt(line.amount)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${TOLERANCE_STYLE[line.tolerance]}`}>{line.tolerance}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs ${line.flag === "OK" ? "text-emerald-400" : line.flag === "Watch" ? "text-amber-400" : "text-red-400"}`}>
                            {line.flag === "OK" ? "✓ OK" : line.flag === "Watch" ? "⚠ Watch" : "✕ Over"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/10 bg-white/[0.02]">
                      <td colSpan={2} className="px-4 py-3 text-white/60 font-medium text-sm">Total Closing Costs</td>
                      <td className="px-4 py-3 font-bold text-white text-sm">{fmt(timeline.totalClosingCosts)}</td>
                      <td colSpan={2} />
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="p-4 border-t border-white/5 bg-amber-500/5">
                <div className="text-xs text-amber-300/70 leading-relaxed">
                  <span className="font-medium text-amber-400">Zero Tolerance</span> fees (Section A & B) cannot increase on the Closing Disclosure. <span className="font-medium text-amber-400">10% Tolerance</span> fees can increase up to 10% in aggregate. <span className="font-medium text-white/40">Can Change</span> fees have no cap.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── RESPA TAB ── */}
        {activeTab === "respa" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">RESPA / TRID Compliance Tracker</div>
              {timeline.respaItems.map((item, i) => (
                <div key={i} className={`p-4 rounded-xl border ${
                  item.status === "Met" ? "bg-emerald-500/8 border-emerald-500/20" :
                  item.status === "Overdue" ? "bg-red-500/8 border-red-500/20" :
                  "bg-white/[0.02] border-white/5"
                }`}>
                  <div className="flex items-start gap-3 mb-2">
                    <span className={`text-sm shrink-0 mt-0.5 ${item.status === "Met" ? "text-emerald-400" : item.status === "Overdue" ? "text-red-400" : "text-white/30"}`}>
                      {item.status === "Met" ? "✓" : item.status === "Overdue" ? "✕" : "○"}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span className="text-white font-medium text-sm">{item.rule}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${
                          item.status === "Met" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" :
                          item.status === "Overdue" ? "text-red-400 border-red-500/30 bg-red-500/10" :
                          "text-white/30 border-white/10 bg-white/5"
                        }`}>{item.status}</span>
                      </div>
                      <div className="text-white/30 text-xs mb-1">Deadline: {item.deadline}</div>
                    </div>
                  </div>
                  <p className="text-white/45 text-xs leading-relaxed ml-6">{item.description}</p>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">RESPA Summary</div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {(["Met", "Pending", "Overdue"] as const).map(s => {
                    const count = timeline.respaItems.filter(r => r.status === s).length;
                    return (
                      <div key={s} className="text-center">
                        <div className={`text-2xl font-bold ${s === "Met" ? "text-emerald-400" : s === "Overdue" ? "text-red-400" : "text-amber-400"}`}>{count}</div>
                        <div className="text-white/35 text-xs">{s}</div>
                      </div>
                    );
                  })}
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(timeline.respaItems.filter(r => r.status === "Met").length / timeline.respaItems.length) * 100}%` }} />
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">What is RESPA / TRID?</div>
                <div className="space-y-3 text-xs text-white/55 leading-relaxed">
                  <p><span className="text-white/70 font-medium">RESPA</span> (Real Estate Settlement Procedures Act) protects buyers by requiring lenders to disclose all closing costs upfront and prohibiting kickbacks between settlement service providers.</p>
                  <p><span className="text-white/70 font-medium">TRID</span> (TILA-RESPA Integrated Disclosure) created the Loan Estimate and Closing Disclosure forms, replacing the old HUD-1 in 2015.</p>
                  <p>If a lender charges more than the tolerance bucket allows, they <span className="text-white/70 font-medium">must cure the violation</span> by giving you a credit at closing — this is not optional.</p>
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-amber-300/80 leading-relaxed">
                <span className="font-medium text-amber-400">Buyer tip:</span> Compare your Loan Estimate line-by-line to the Closing Disclosure. Any fee increase in the Zero-tolerance bucket is a RESPA violation — you are entitled to a lender cure.
              </div>
            </div>
          </div>
        )}

        {/* ── CASH TO CLOSE TAB ── */}
        {activeTab === "cashclose" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              {timeline.closingCosts.map(cat => {
                const catTotal = cat.items.reduce((s, i) => s + i.amount, 0);
                return (
                  <div key={cat.name} className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                      <div className="text-xs font-medium text-white/60 uppercase tracking-wide">{cat.name}</div>
                      <div className={`text-sm font-bold ${catTotal < 0 ? "text-emerald-400" : "text-white"}`}>
                        {catTotal < 0 ? "−" : "+"}{fmt(Math.abs(catTotal))}
                      </div>
                    </div>
                    {cat.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between px-5 py-2.5 border-b border-white/[0.03] last:border-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white/60 text-xs">{item.label}</span>
                          {item.negotiable && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/5 px-1.5 py-0.5 rounded-full">Negotiable</span>}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-white/25">{item.paidBy}</span>
                          <span className={`text-sm font-semibold ${item.amount < 0 ? "text-emerald-400" : "text-white"}`}>
                            {item.amount < 0 ? "−" : ""}{fmt(Math.abs(item.amount))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-5">Cash to Close Summary</div>
                <div className="space-y-3 text-sm mb-5">
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Purchase Price</span>
                    <span className="text-white">{fmt(property.price)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Down Payment ({Math.round(timeline.downPaymentPct * 100)}%)</span>
                    <span className="text-white">{fmt(timeline.downPayment)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Loan Amount</span>
                    <span className="text-white/50">−{fmt(timeline.loanAmount)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Total Closing Costs</span>
                    <span className="text-white">{fmt(timeline.totalClosingCosts)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Lender Credits</span>
                    <span className="text-emerald-400">−{fmt(timeline.lenderCredits)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50">Seller Credits</span>
                    <span className="text-emerald-400">−{fmt(timeline.sellerCredits)}</span>
                  </div>
                  <div className="flex justify-between py-3 bg-[#2E86AB]/10 rounded-xl px-3 -mx-1 mt-2">
                    <span className="text-white font-semibold">Cash to Close</span>
                    <span className="text-[#2E86AB] font-bold text-lg">{fmt(timeline.cashToClose)}</span>
                  </div>
                </div>

                <div className="text-xs text-white/35 leading-relaxed">
                  Bring a cashier's check or wire transfer to closing. Personal checks are not accepted. Confirm wire instructions with title company by phone — never by email.
                </div>
              </div>

              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-xs text-red-300/80 leading-relaxed">
                <span className="font-medium text-red-400">Wire Fraud Warning: </span>
                Closing wire fraud costs buyers billions annually. Always confirm wire instructions via a verified phone call to the title company. Never wire based on email instructions alone, even if they appear legitimate.
              </div>

              <Link href={`/due-diligence/${property.id}`}
                className="block w-full text-center bg-white/5 border border-white/10 hover:border-[#2E86AB]/30 hover:bg-[#2E86AB]/5 text-white/70 hover:text-white font-medium py-3 rounded-xl transition-all text-sm">
                ← View Due Diligence Report
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
