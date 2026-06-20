"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateForeclosureReport, DistressType } from "@/lib/foreclosure";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const DISTRESS_STYLE: Record<DistressType, string> = {
  Foreclosure: "text-red-400 border-red-500/30 bg-red-500/10",
  "Short Sale": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  REO: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  "Tax Lien": "text-purple-400 border-purple-500/30 bg-purple-500/10",
  Probate: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  "Divorce Sale": "text-pink-400 border-pink-500/30 bg-pink-500/10",
  "Fire Damage": "text-red-500 border-red-600/30 bg-red-600/10",
  "Vacant/Abandoned": "text-gray-400 border-gray-500/30 bg-gray-500/10",
};

const SEVERITY_STYLE: Record<string, string> = {
  Minor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  Moderate: "text-amber-400 bg-amber-500/10 border-amber-500/30",
  Major: "text-orange-400 bg-orange-500/10 border-orange-500/30",
  "Deal Killer": "text-red-400 bg-red-500/10 border-red-500/30",
};

const REC_STYLE: Record<string, string> = {
  "Strong Buy": "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
  "Buy": "text-[#2E86AB] border-[#2E86AB]/20 bg-[#2E86AB]/5",
  "Proceed with Caution": "text-amber-400 border-amber-500/20 bg-amber-500/5",
  "Pass": "text-red-400 border-red-500/20 bg-red-500/5",
};

const URGENCY_STYLE: Record<string, string> = {
  Immediate: "text-red-400 border-red-500/30 bg-red-500/10",
  "Pre-Occupancy": "text-orange-400 border-orange-500/30 bg-orange-500/10",
  "Year 1": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Optional: "text-white/40 border-white/10 bg-white/5",
};

const LIEN_COLOR: Record<string, string> = {
  Mortgage: "#2E86AB",
  Tax: "#ef4444",
  HOA: "#f97316",
  Mechanic: "#a855f7",
  Judgment: "#ec4899",
};

export default function ForeclosureDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"arv" | "liens" | "repairs" | "timeline" | "financing">("arv");
  const [showAllDD, setShowAllDD] = useState(false);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🏚</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/foreclosure" className="text-[#2E86AB] hover:underline">← Back to Distressed</Link>
        </div>
      </div>
    );
  }

  const report = generateForeclosureReport(property);

  const tabs = [
    { id: "arv", label: "ARV & Deal Analysis" },
    { id: "liens", label: "Liens & Title" },
    { id: "repairs", label: "Repair Scope" },
    { id: "timeline", label: "Foreclosure Timeline" },
    { id: "financing", label: "Financing Options" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/foreclosure" className="text-white/40 text-sm hover:text-white/70 transition-colors">← Distressed Properties</Link>
          <div className="ml-auto flex items-center gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${DISTRESS_STYLE[report.distressType]}`}>{report.distressType}</span>
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${REC_STYLE[report.arv.recommendation]}`}>{report.arv.recommendation}</span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-52 rounded-xl shrink-0 flex flex-col justify-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="relative z-10">
                <div className="text-white font-bold text-2xl">{fmt(report.listPrice)}</div>
                <div className="flex items-center gap-2">
                  <span className="text-white/40 text-xs line-through">{fmt(report.estimatedMarketValue)}</span>
                  <span className="text-emerald-400 text-xs font-bold">−{report.discountToPricePercent}%</span>
                </div>
              </div>
            </div>

            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-1">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · {property.sqft.toLocaleString()} sqft · Built {property.yearBuilt}</p>
              <p className="text-white/30 text-xs mb-4">{report.foreclosureStage}</p>

              {/* Price waterfall */}
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  { label: "List Price", value: fmtK(report.listPrice), color: "text-white" },
                  { label: "Repairs (mid)", value: `+${fmtK(Math.round((report.repairLow + report.repairHigh) / 2))}`, color: "text-red-400" },
                  { label: "All-In Cost", value: fmtK(report.arv.allInCostLow), color: "text-amber-400" },
                  { label: "ARV", value: fmtK(report.arv.afterRepairValue), color: "text-emerald-400" },
                ].map(s => (
                  <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
                    <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
                    <div className="text-white/30 text-[10px] mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key metrics */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-44">
              {[
                { label: "Flip ROI", value: `${report.arv.flipROILow}–${report.arv.flipROIHigh}%`, color: report.arv.flipROIHigh >= 20 ? "text-emerald-400" : "text-amber-400" },
                { label: "Hold Cap Rate", value: `${report.arv.holdCapRate}%`, color: report.arv.holdCapRate >= 5 ? "text-emerald-400" : "text-amber-400" },
                { label: "70% Rule Max", value: fmtK(report.arv.rule70pct), color: "text-[#2E86AB]" },
                { label: "Liens", value: `${report.liens.length} · ${fmtK(report.totalLienLoad)}`, color: "text-amber-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                  <div className={`text-base font-bold leading-tight ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-[10px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Insights + flags */}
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

        {/* ── ARV & DEAL ANALYSIS ── */}
        {activeTab === "arv" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              {/* ARV waterfall */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">ARV Deal Waterfall</div>
                </div>
                {[
                  { label: "After Repair Value (ARV)", value: fmt(report.arv.afterRepairValue), note: report.arv.arvMethod, color: "text-emerald-400 font-bold" },
                  { label: "Repair Estimate (low)", value: `−${fmt(report.repairLow)}`, note: "Conservative estimate — cosmetic to moderate", color: "text-red-400" },
                  { label: "Repair Estimate (high)", value: `−${fmt(report.repairHigh)}`, note: "Full scope including contingency", color: "text-red-400" },
                  { label: "Gross Profit (best case)", value: fmt(report.arv.grossProfitHigh), note: "ARV − list price − low repair", color: report.arv.grossProfitHigh > 0 ? "text-emerald-400" : "text-red-400" },
                  { label: "Gross Profit (worst case)", value: fmt(report.arv.grossProfitLow), note: "ARV − list price − high repair", color: report.arv.grossProfitLow > 0 ? "text-emerald-400" : "text-red-400" },
                  { label: "70% Rule Max Offer", value: fmt(report.arv.rule70pct), note: "0.70 × ARV − low repair estimate", color: "text-[#2E86AB] font-bold" },
                ].map(r => (
                  <div key={r.label} className="flex justify-between items-center px-5 py-3 border-b border-white/[0.03] last:border-0">
                    <div>
                      <div className="text-white/70 text-sm">{r.label}</div>
                      <div className="text-white/25 text-[10px] mt-0.5">{r.note}</div>
                    </div>
                    <span className={`text-sm ${r.color}`}>{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Auction bid strategies */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Bid Strategy Builder</div>
                </div>
                <div className="grid md:grid-cols-3 divide-x divide-white/5">
                  {report.auctionBids.map(bid => (
                    <div key={bid.strategy} className="p-5">
                      <div className="text-white/40 text-xs mb-1">{bid.strategy}</div>
                      <div className="text-2xl font-bold text-white mb-1">{fmt(bid.amount)}</div>
                      <div className="text-white/30 text-[10px] mb-3">Win probability: <span className="text-amber-400">{bid.winProbability}</span></div>
                      <p className="text-white/50 text-xs leading-relaxed mb-3">{bid.reasoning}</p>
                      <div className="text-xs">
                        <span className="text-white/30">Expected ROI: </span>
                        <span className={`font-semibold ${bid.expectedROI >= 20 ? "text-emerald-400" : bid.expectedROI >= 10 ? "text-amber-400" : "text-red-400"}`}>{bid.expectedROI}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* DD Checklist */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-4">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Due Diligence Checklist</div>
                  <button onClick={() => setShowAllDD(!showAllDD)} className="text-xs text-[#2E86AB] hover:underline">
                    {showAllDD ? "Show critical only" : "Show all"}
                  </button>
                </div>
                <div className="space-y-2">
                  {report.dueDiligenceChecklist
                    .filter(t => showAllDD || t.critical)
                    .map((t, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className={`w-4 h-4 rounded border shrink-0 mt-0.5 flex items-center justify-center ${t.critical ? "border-red-500/40 bg-red-500/10" : "border-white/15 bg-white/5"}`}>
                          {t.critical && <div className="w-1.5 h-1.5 rounded-full bg-red-400" />}
                        </div>
                        <div className="flex-1">
                          <span className="text-white/70 text-sm">{t.task}</span>
                          <span className="ml-2 text-white/25 text-[10px]">{t.timeframe}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Recommendation */}
              <div className={`p-5 rounded-2xl border ${REC_STYLE[report.arv.recommendation]}`}>
                <div className="text-xs uppercase tracking-widest mb-2 opacity-60">LivIn Verdict</div>
                <div className="text-3xl font-bold mb-2">{report.arv.recommendation}</div>
                <div className="text-xs opacity-70 leading-relaxed">
                  {report.arv.recommendation === "Strong Buy" && "Exceptional discount. All-in cost well within 70% rule. Strong flip or hold fundamentals."}
                  {report.arv.recommendation === "Buy" && "Solid deal at current price. Returns are acceptable if repairs come in at estimate."}
                  {report.arv.recommendation === "Proceed with Caution" && "Marginal deal. Negotiate price down or have contractor verify repair costs before proceeding."}
                  {report.arv.recommendation === "Pass" && "Deal doesn't pencil at list price. Counter significantly below ask or walk."}
                </div>
              </div>

              {/* Max offer box */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Max Offer Calculator</div>
                {[
                  { label: "ARV", value: fmt(report.arv.afterRepairValue) },
                  { label: "× 70% Rule", value: fmt(Math.round(report.arv.afterRepairValue * 0.70)) },
                  { label: "− Repairs (low)", value: `−${fmt(report.repairLow)}` },
                  { label: "= Max Cash Offer", value: fmt(report.arv.maxOfferCash), bold: true, color: "text-[#2E86AB]" },
                  { label: "= Max (Financed)", value: fmt(report.arv.maxOfferFinanced), bold: false, color: "text-[#2E86AB]/70" },
                  { label: "List Price", value: fmt(report.listPrice), color: report.listPrice <= report.arv.maxOfferCash ? "text-emerald-400" : "text-red-400" },
                ].map(r => (
                  <div key={r.label} className={`flex justify-between py-2 border-b border-white/[0.04] last:border-0 text-xs ${r.bold ? "font-bold" : ""}`}>
                    <span className="text-white/50">{r.label}</span>
                    <span className={r.color ?? "text-white"}>{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Flip vs Hold */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Exit Strategy</div>
                <div className="space-y-3">
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <div className="text-xs text-white/30 mb-1">Fix & Flip</div>
                    <div className={`text-xl font-bold ${report.arv.flipROIHigh >= 20 ? "text-emerald-400" : "text-amber-400"}`}>{report.arv.flipROILow}–{report.arv.flipROIHigh}% ROI</div>
                    <div className="text-white/30 text-[10px] mt-0.5">after all costs and repairs</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-xl p-3">
                    <div className="text-xs text-white/30 mb-1">Buy & Hold (post-reno)</div>
                    <div className={`text-xl font-bold ${report.arv.holdCapRate >= 5 ? "text-emerald-400" : "text-amber-400"}`}>{report.arv.holdCapRate}% cap rate</div>
                    <div className="text-white/30 text-[10px] mt-0.5">on all-in cost basis</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── LIENS & TITLE ── */}
        {activeTab === "liens" && (
          <div className="space-y-5">
            {/* Lien stack */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="flex justify-between items-center">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Lien Stack</div>
                  <div className="text-xs text-white/30">Total lien load: <span className="text-amber-400 font-medium">{fmtK(report.totalLienLoad)}</span></div>
                </div>
              </div>
              {report.liens.map(lien => (
                <div key={lien.priority} className="px-5 py-4 border-b border-white/[0.03] last:border-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                        style={{ backgroundColor: `${LIEN_COLOR[lien.type]}20`, color: LIEN_COLOR[lien.type], border: `1px solid ${LIEN_COLOR[lien.type]}40` }}>
                        {lien.priority}
                      </div>
                      <div>
                        <div className="text-white font-medium text-sm">{lien.holder}</div>
                        <div className="text-white/40 text-xs">{lien.type} Lien · Priority {lien.priority}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-white font-bold">{fmt(lien.amount)}</div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${lien.status === "Active" ? "text-red-400 border-red-500/30 bg-red-500/10" : lien.status === "Disputed" ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"}`}>
                        {lien.status}
                      </span>
                    </div>
                  </div>
                  <div className="ml-10 text-white/35 text-xs leading-relaxed">{lien.notes}</div>
                  {/* Bar */}
                  <div className="ml-10 mt-2">
                    <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                      <div className="h-full rounded-full" style={{
                        width: `${Math.min(95, (lien.amount / report.arv.afterRepairValue) * 100)}%`,
                        backgroundColor: LIEN_COLOR[lien.type],
                        opacity: 0.6,
                      }} />
                    </div>
                    <div className="text-white/20 text-[10px] mt-1">{Math.round((lien.amount / report.arv.afterRepairValue) * 100)}% of ARV</div>
                  </div>
                </div>
              ))}
              <div className="px-5 py-3 bg-white/[0.02] border-t border-white/8 flex justify-between">
                <span className="text-white/60 text-sm font-medium">Total Lien Load</span>
                <span className={`font-bold ${report.totalLienLoad > report.listPrice ? "text-red-400" : "text-amber-400"}`}>{fmtK(report.totalLienLoad)}</span>
              </div>
            </div>

            {/* Title issues */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Title Issues</div>
              </div>
              {report.titleIssues.map((issue, i) => (
                <div key={i} className="px-5 py-4 border-b border-white/[0.03] last:border-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${SEVERITY_STYLE[issue.severity]}`}>{issue.severity}</span>
                        <span className="text-white font-medium text-sm">{issue.issue}</span>
                      </div>
                      <div className="text-white/35 text-xs">{issue.notes}</div>
                    </div>
                    <div className="text-right shrink-0">
                      {issue.estimatedCost > 0 ? (
                        <>
                          <div className="text-amber-400 font-medium text-sm">{fmt(issue.estimatedCost)}</div>
                          <div className="text-white/25 text-[10px]">est. cure cost</div>
                        </>
                      ) : (
                        <div className="text-white/30 text-xs">No direct cost</div>
                      )}
                    </div>
                  </div>
                  <div className="text-white/25 text-xs">Resolution: {issue.resolutionTime}</div>
                </div>
              ))}
            </div>

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
              <span className="text-amber-400 font-medium">Title Insurance is non-negotiable: </span>
              Always purchase an owner's title insurance policy on distressed acquisitions. One-time premium (typically 0.5–1% of purchase price) protects against hidden liens, forgery, easements, and prior claims discovered after closing.
            </div>
          </div>
        )}

        {/* ── REPAIRS ── */}
        {activeTab === "repairs" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: "Repair Low", value: fmtK(report.repairLow), sub: "Conservative / cosmetic scope", color: "text-amber-400" },
                { label: "Repair High", value: fmtK(report.repairHigh), sub: "Full scope + contingency", color: "text-red-400" },
                { label: "Contingency (15%)", value: fmtK(Math.round(report.repairHigh * 0.15)), sub: "Always budget above estimate", color: "text-orange-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <div className={`text-2xl font-bold mb-0.5 ${s.color}`}>{s.value}</div>
                  <div className="text-white/30 text-xs">{s.label}</div>
                  <div className="text-white/20 text-[10px] mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Repair Scope — {report.repairs.length} line items</div>
              </div>
              {["Immediate", "Pre-Occupancy", "Year 1", "Optional"].map(urgency => {
                const items = report.repairs.filter(r => r.urgency === urgency);
                if (items.length === 0) return null;
                return (
                  <div key={urgency}>
                    <div className="px-5 py-2 border-b border-white/5 bg-white/[0.01]">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${URGENCY_STYLE[urgency]}`}>{urgency}</span>
                    </div>
                    {items.map(r => (
                      <div key={r.category} className="px-5 py-3.5 border-b border-white/[0.03] last:border-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-white font-medium text-sm">{r.category}</span>
                              {r.diy && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">DIY possible</span>}
                            </div>
                            <div className="text-white/40 text-xs">{r.description}</div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-white font-medium text-sm">{fmt(r.lowCost)} – {fmt(r.highCost)}</div>
                            <div className="text-white/25 text-[10px]">est. range</div>
                          </div>
                        </div>
                        {/* Cost bar */}
                        <div className="mt-2 w-full bg-white/5 rounded-full h-1 overflow-hidden">
                          <div className="h-full bg-amber-400/50 rounded-full" style={{ width: `${Math.min(95, (r.highCost / report.repairHigh) * 100 * 3)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
              <div className="px-5 py-3 bg-white/[0.02] border-t border-white/8 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-white/30 text-xs mb-0.5">Total Low Estimate</div>
                  <div className="text-amber-400 font-bold">{fmtK(report.repairLow)}</div>
                </div>
                <div>
                  <div className="text-white/30 text-xs mb-0.5">Total High Estimate</div>
                  <div className="text-red-400 font-bold">{fmtK(report.repairHigh)}</div>
                </div>
              </div>
            </div>

            <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
              <span className="text-[#2E86AB] font-medium">Contractor tip: </span>
              Get 3 bids for any item over $2,000. Require licensed and insured contractors for structural, electrical, and plumbing work. Never pay more than 30% upfront. For distressed properties, always do a scope walkthrough with your GC before making an offer.
            </div>
          </div>
        )}

        {/* ── FORECLOSURE TIMELINE ── */}
        {activeTab === "timeline" && (
          <div className="space-y-5">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-6 bottom-6 w-0.5 bg-white/5" />

              <div className="space-y-4">
                {report.timeline.map((step, i) => {
                  const isCurrent = step.stage === report.foreclosureStage ||
                    (report.foreclosureStage === "REO (Bank-Owned)" && step.stage === "REO (Lender Takes Title)");
                  return (
                    <div key={i} className={`relative flex gap-4 ${isCurrent ? "opacity-100" : "opacity-60"}`}>
                      {/* Dot */}
                      <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center text-xs font-bold border-2 z-10 ${
                        isCurrent ? "bg-[#2E86AB] border-[#2E86AB] text-white" :
                        step.buyerOpportunity ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400" :
                        "bg-white/5 border-white/10 text-white/30"
                      }`}>
                        {step.daysFromStart === 0 ? "0" : `+${step.daysFromStart}d`}
                      </div>

                      <div className={`flex-1 rounded-2xl p-4 mb-2 border ${isCurrent ? "bg-[#2E86AB]/5 border-[#2E86AB]/20" : "bg-white/[0.02] border-white/5"}`}>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <h3 className={`font-semibold text-sm ${isCurrent ? "text-[#2E86AB]" : "text-white/80"}`}>{step.stage}</h3>
                            {isCurrent && <span className="text-[10px] text-[#2E86AB] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">Current Stage</span>}
                          </div>
                          {step.buyerOpportunity && (
                            <span className="text-[10px] text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 rounded-full shrink-0">Buyer Opportunity</span>
                          )}
                        </div>
                        <p className="text-white/50 text-xs leading-relaxed mb-2">{step.description}</p>
                        <div className="flex items-start gap-1.5 text-xs">
                          <span className="text-[#2E86AB] shrink-0">→</span>
                          <span className="text-white/60">{step.keyAction}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── FINANCING ── */}
        {activeTab === "financing" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {report.financing.map(f => (
                <div key={f.name} className={`bg-white/[0.02] border rounded-2xl p-5 transition-all ${!f.available ? "opacity-40 border-white/5" : f.type === "Cash" || f.type === "Hard Money" ? "border-[#2E86AB]/15" : "border-white/5"}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-white font-semibold">{f.name}</h3>
                        {!f.available && <span className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 rounded-full">Not Available</span>}
                      </div>
                      <div className="text-white/35 text-xs mt-0.5">
                        {f.rate > 0 ? `${f.rate}% rate` : "No financing"} · {f.ltv > 0 ? `${f.ltv}% LTV` : "Cash"} · {f.term}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold text-[#2E86AB]">{f.closingDays} days</div>
                      <div className="text-white/25 text-[10px]">to close</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4 text-xs text-center">
                    <div className="bg-white/[0.03] rounded-lg p-2">
                      <div className="text-white font-semibold">{f.monthlyPayment > 0 ? fmt(f.monthlyPayment) : "—"}<span className="text-white/30 font-normal text-[10px]">/mo</span></div>
                      <div className="text-white/25 text-[10px]">Monthly P&I</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2">
                      <div className="text-white font-semibold">{f.ltv > 0 ? fmt(Math.round(report.listPrice * f.ltv / 100)) : fmt(report.listPrice)}</div>
                      <div className="text-white/25 text-[10px]">{f.ltv > 0 ? `${f.ltv}% loan` : "Full cash"}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-white/25 mb-1.5">Pros</div>
                      {f.pros.map(p => <div key={p} className="flex items-start gap-1.5 text-emerald-400/70 mb-1"><span className="shrink-0">✓</span><span className="text-white/50">{p}</span></div>)}
                    </div>
                    <div>
                      <div className="text-white/25 mb-1.5">Cons</div>
                      {f.cons.map(c => <div key={c} className="flex items-start gap-1.5 text-red-400/60 mb-1"><span className="shrink-0">✕</span><span className="text-white/50">{c}</span></div>)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Financing Decision Matrix</div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Option", "Down", "Monthly Cost", "Close Speed", "Best For", "Available"].map(h => (
                        <th key={h} className="text-left text-white/30 font-medium px-3 py-2 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.financing.map(f => (
                      <tr key={f.name} className={`border-b border-white/[0.03] ${!f.available ? "opacity-35" : "hover:bg-white/[0.02]"}`}>
                        <td className="px-3 py-2.5 text-white/80 font-medium">{f.name}</td>
                        <td className="px-3 py-2.5 text-white/50">{f.ltv > 0 ? `${100 - f.ltv}%` : "100%"}</td>
                        <td className="px-3 py-2.5 text-amber-400">{f.monthlyPayment > 0 ? fmt(f.monthlyPayment) : "—"}</td>
                        <td className={`px-3 py-2.5 font-medium ${f.closingDays <= 14 ? "text-emerald-400" : f.closingDays <= 30 ? "text-amber-400" : "text-red-400"}`}>{f.closingDays}d</td>
                        <td className="px-3 py-2.5 text-white/40">{f.type === "Cash" ? "Auctions, competitive markets" : f.type === "Hard Money" ? "Fix & flip" : f.type === "FHA 203k" ? "Owner-occupy + renovate" : "Stabilized REO"}</td>
                        <td className="px-3 py-2.5">{f.available ? <span className="text-emerald-400">✓</span> : <span className="text-red-400">✕</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
