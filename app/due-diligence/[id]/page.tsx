"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateDueDiligenceReport, type HazardLevel, type InspectionSeverity } from "@/lib/duediligence";

function fmt(n: number) {
  return `$${n.toLocaleString()}`;
}

const SEV_COLOR: Record<InspectionSeverity, string> = {
  Critical: "text-red-400 border-red-500/30 bg-red-500/10",
  Major: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Minor: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Cosmetic: "text-white/40 border-white/10 bg-white/5",
};

const HAZARD_COLOR: Record<HazardLevel, string> = {
  None: "text-white/30 border-white/10 bg-white/5",
  Low: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  Moderate: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  High: "text-red-400 border-red-500/30 bg-red-500/10",
  "Very High": "text-red-500 border-red-600/40 bg-red-600/15",
};

const HAZARD_BAR: Record<HazardLevel, number> = {
  None: 0, Low: 20, Moderate: 45, High: 70, "Very High": 95,
};

export default function DueDiligenceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"inspection" | "clue" | "title" | "environmental" | "checklist">("inspection");
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/due-diligence" className="text-[#2E86AB] hover:underline">← Back</Link>
        </div>
      </div>
    );
  }

  const report = generateDueDiligenceReport(property);
  const { inspection, clue, title, environmental } = report;

  const tabs = [
    { id: "inspection", label: "Inspection" },
    { id: "clue", label: "CLUE Report" },
    { id: "title", label: "Title Search" },
    { id: "environmental", label: "Environmental" },
    { id: "checklist", label: "DD Checklist" },
  ] as const;

  const overallRiskColor = inspection.overallRisk === "High" ? "text-red-400" : inspection.overallRisk === "Moderate" ? "text-amber-400" : "text-emerald-400";

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/due-diligence" className="text-white/40 text-sm hover:text-white/70 transition-colors">← All Properties</Link>
          <div className="ml-auto flex gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
              inspection.overallRisk === "High" ? "bg-red-500/15 border-red-500/30 text-red-400" :
              inspection.overallRisk === "Moderate" ? "bg-amber-500/15 border-amber-500/30 text-amber-400" :
              "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
            }`}>{inspection.overallRisk} Risk Property</span>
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
              <div className="relative z-10 text-white font-bold text-xl">{fmt(property.price)}</div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-3">{property.city}, {property.state} · Built {property.yearBuilt} · {2025 - property.yearBuilt} years old</p>
              <div className="flex flex-wrap gap-2 text-xs text-white/40">
                <span className="border border-white/10 bg-white/5 px-2.5 py-1 rounded-full">{property.beds}bd / {property.baths}ba / {property.sqft.toLocaleString()} sqft</span>
                <span className="border border-white/10 bg-white/5 px-2.5 py-1 rounded-full">{property.type}</span>
                <span className="border border-white/10 bg-white/5 px-2.5 py-1 rounded-full">Flood: {property.neighborhood.floodRisk}</span>
              </div>
            </div>

            {/* Risk summary cards */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className={`text-xl font-bold ${overallRiskColor}`}>{inspection.overallRisk}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Insp. Risk</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className="text-xl font-bold text-white">{fmt(inspection.totalCost)}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Repair Est.</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className={`text-xl font-bold ${clue.insurabilityRating === "Excellent" ? "text-emerald-400" : clue.insurabilityRating === "Good" ? "text-[#2E86AB]" : "text-amber-400"}`}>
                  {clue.insurabilityRating}
                </div>
                <div className="text-white/35 text-[10px] mt-0.5">CLUE Rating</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                <div className={`text-xl font-bold ${title.titleGrade === "Clean" ? "text-emerald-400" : "text-amber-400"}`}>{title.titleGrade}</div>
                <div className="text-white/35 text-[10px] mt-0.5">Title Status</div>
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

        {/* ── INSPECTION TAB ── */}
        {activeTab === "inspection" && (
          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-3">
              {/* Summary bar */}
              <div className="grid grid-cols-4 gap-3">
                {(["Critical", "Major", "Minor", "Cosmetic"] as InspectionSeverity[]).map(sev => {
                  const count = sev === "Critical" ? inspection.criticalCount : sev === "Major" ? inspection.majorCount : sev === "Minor" ? inspection.minorCount : inspection.cosmeticCount;
                  return (
                    <div key={sev} className={`rounded-xl p-3 text-center border ${SEV_COLOR[sev]}`}>
                      <div className="text-xl font-bold">{count}</div>
                      <div className="text-[10px] mt-0.5 opacity-80">{sev}</div>
                    </div>
                  );
                })}
              </div>

              {/* Findings list */}
              <div className="text-xs text-white/40 uppercase tracking-widest mt-1">Inspection Findings</div>
              <div className="space-y-2">
                {inspection.findings.map(f => (
                  <div key={f.id} className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                    <div className="flex items-start gap-3 mb-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium shrink-0 mt-0.5 ${SEV_COLOR[f.severity]}`}>{f.severity}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-white font-medium text-sm">{f.item}</span>
                          <span className="text-white/30 text-xs">{f.category}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-white font-semibold text-sm">{fmt(f.estimatedCost)}</div>
                        <div className={`text-[10px] ${f.negotiationLeverage === "High" ? "text-emerald-400" : f.negotiationLeverage === "Medium" ? "text-amber-400" : "text-white/30"}`}>
                          {f.negotiationLeverage} Leverage
                        </div>
                      </div>
                    </div>
                    <p className="text-white/45 text-xs leading-relaxed ml-0 mb-2">{f.description}</p>
                    <div className={`inline-flex text-[10px] px-2 py-0.5 rounded-full border ${
                      f.recommendation === "Require Repair" ? "text-red-400 border-red-500/30 bg-red-500/10" :
                      f.recommendation === "Negotiate Credit" ? "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10" :
                      f.recommendation === "Monitor" ? "text-amber-400 border-amber-500/30 bg-amber-500/10" :
                      "text-white/30 border-white/10 bg-white/5"
                    }`}>
                      → {f.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Negotiation Intelligence</div>
                <div className="text-3xl font-bold text-white mb-1">{fmt(inspection.totalCost)}</div>
                <div className="text-white/35 text-xs mb-4">Total estimated repair cost</div>
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/50">Leverage Score</span>
                    <span className={`font-semibold ${inspection.negotiationLeverageScore >= 60 ? "text-emerald-400" : inspection.negotiationLeverageScore >= 35 ? "text-amber-400" : "text-white/50"}`}>
                      {inspection.negotiationLeverageScore}/100
                    </span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2E86AB] to-emerald-400" style={{ width: `${inspection.negotiationLeverageScore}%` }} />
                  </div>
                </div>
                <div className="space-y-2">
                  {inspection.topActions.map((a, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-white/55">
                      <span className="text-[#2E86AB] shrink-0 mt-0.5">✦</span>
                      <span>{a}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Cost Breakdown</div>
                {(["Critical", "Major", "Minor", "Cosmetic"] as InspectionSeverity[]).map(sev => {
                  const sevFindings = inspection.findings.filter(f => f.severity === sev);
                  const total = sevFindings.reduce((s, f) => s + f.estimatedCost, 0);
                  if (!sevFindings.length) return null;
                  const pct = Math.round(total / inspection.totalCost * 100);
                  return (
                    <div key={sev} className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white/50">{sev}</span>
                        <span className="text-white">{fmt(total)}</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div className={`h-full rounded-full ${sev === "Critical" ? "bg-red-400" : sev === "Major" ? "bg-amber-400" : sev === "Minor" ? "bg-[#2E86AB]" : "bg-white/20"}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── CLUE TAB ── */}
        {activeTab === "clue" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">C.L.U.E. Claims History (7 Years)</div>
                {clue.claims.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-3xl mb-2">✓</div>
                    <div className="text-emerald-400 font-semibold mb-1">No Claims Found</div>
                    <div className="text-white/40 text-sm">Clean CLUE report — no claims in the past 7 years.</div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {clue.claims.map((c, i) => (
                      <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-white font-medium text-sm">{c.type}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${c.status === "Paid" ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"}`}>
                            {c.status}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-white/40">{c.year}</span>
                          <span className="text-white font-semibold">{fmt(c.amount)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {clue.redFlags.length > 0 && (
                <div className="bg-red-500/10 border border-red-500/25 rounded-2xl p-5">
                  <div className="text-red-400 text-xs uppercase tracking-widest mb-3 font-medium">Red Flags</div>
                  <div className="space-y-2">
                    {clue.redFlags.map((f, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-red-300/80">
                        <span className="shrink-0">⚠</span><span>{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-5">Insurance Risk Profile</div>
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div className="text-center">
                    <div className={`text-3xl font-bold mb-0.5 ${clue.insurabilityRating === "Excellent" ? "text-emerald-400" : clue.insurabilityRating === "Good" ? "text-[#2E86AB]" : clue.insurabilityRating === "Fair" ? "text-amber-400" : "text-red-400"}`}>
                      {clue.insurabilityRating}
                    </div>
                    <div className="text-white/35 text-xs">Insurability</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white mb-0.5">{clue.riskScore}</div>
                    <div className="text-white/35 text-xs">Risk Score / 100</div>
                  </div>
                </div>
                <div className="mb-5">
                  <div className="text-xs text-white/40 mb-1">Risk Score</div>
                  <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-red-400 via-amber-400 to-emerald-400" style={{ width: `${clue.riskScore}%` }} />
                  </div>
                  <div className="flex justify-between text-[10px] text-white/20 mt-1"><span>Difficult</span><span>Excellent</span></div>
                </div>
                <div className="border-t border-white/5 pt-4">
                  <div className="text-xs text-white/40 mb-2">Estimated Annual Premium</div>
                  <div className="text-2xl font-bold text-white mb-1">{fmt(clue.estimatedAnnualPremium)}/yr</div>
                  <div className="text-white/35 text-xs">Based on claims history and property characteristics. Get 3+ quotes.</div>
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-2">Report Note</div>
                <p className="text-white/55 text-sm leading-relaxed">{clue.notes}</p>
              </div>

              <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/25 rounded-2xl p-4 text-xs text-white/60 leading-relaxed">
                <span className="text-[#2E86AB] font-medium">What is CLUE?</span> The Comprehensive Loss Underwriting Exchange is a database of property insurance claims maintained by LexisNexis. Most insurers use CLUE reports when underwriting new policies. Buyers should request the report from the seller before closing.
              </div>
            </div>
          </div>
        )}

        {/* ── TITLE TAB ── */}
        {activeTab === "title" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Ownership History</div>
                <div className="relative">
                  <div className="absolute left-3 top-0 bottom-0 w-px bg-white/10" />
                  <div className="space-y-4 pl-8">
                    {title.ownershipHistory.map((o, i) => (
                      <div key={i} className="relative">
                        <div className="absolute -left-5 top-1.5 w-2 h-2 rounded-full bg-[#2E86AB]" />
                        <div className="text-white font-medium text-sm">{o.owner}</div>
                        <div className="flex gap-3 text-xs text-white/40 mt-0.5">
                          <span>{o.year}</span>
                          <span>{o.price > 0 ? fmt(o.price) : "—"}</span>
                        </div>
                      </div>
                    ))}
                    <div className="relative">
                      <div className="absolute -left-5 top-1.5 w-2 h-2 rounded-full bg-emerald-400" />
                      <div className="text-emerald-400 font-medium text-sm">You (Prospective Buyer)</div>
                      <div className="text-xs text-white/40 mt-0.5">2025 · {fmt(property.price)}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Active Liens</div>
                <div className="space-y-3">
                  {title.liens.map((l, i) => (
                    <div key={i} className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-white text-sm font-medium">{l.type}</div>
                        <div className="text-white/40 text-xs">{l.status}</div>
                      </div>
                      <div className="text-white font-semibold text-sm shrink-0">{fmt(l.amount)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className={`p-5 rounded-2xl border ${title.titleGrade === "Clean" ? "bg-emerald-500/10 border-emerald-500/25" : "bg-amber-500/10 border-amber-500/25"}`}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{title.titleGrade === "Clean" ? "✓" : "⚠"}</span>
                  <div>
                    <div className={`font-bold text-lg ${title.titleGrade === "Clean" ? "text-emerald-400" : "text-amber-400"}`}>{title.titleGrade}</div>
                    <div className="text-white/40 text-xs">Title Status</div>
                  </div>
                </div>
                <p className="text-white/55 text-sm leading-relaxed">{title.recommendation}</p>
              </div>

              {title.issues.length > 0 && (
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                  <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Title Issues</div>
                  <div className="space-y-4">
                    {title.issues.map((issue, i) => (
                      <div key={i} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs font-medium ${issue.severity === "Blocking" ? "text-red-400" : issue.severity === "Concern" ? "text-amber-400" : "text-white/50"}`}>
                            {issue.severity}
                          </span>
                          <span className="text-white font-medium text-sm">{issue.type}</span>
                        </div>
                        <p className="text-white/45 text-xs mb-2 leading-relaxed">{issue.description}</p>
                        <div className="flex items-start gap-1.5 text-xs text-[#2E86AB]">
                          <span className="shrink-0">→</span><span>{issue.resolution}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Title Insurance</div>
                <div className="text-2xl font-bold text-white mb-1">{fmt(title.titleInsuranceCost)}</div>
                <div className="text-white/35 text-xs mb-3">One-time owner's policy premium</div>
                <div className="text-white/50 text-xs leading-relaxed">
                  Owner's title insurance protects you against undiscovered title defects — forged deeds, undisclosed heirs, recording errors — for as long as you own the property. Always purchase this; it's a one-time cost.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── ENVIRONMENTAL TAB ── */}
        {activeTab === "environmental" && (
          <div className="space-y-5">
            {/* Overall */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 text-center">
                <div className={`text-4xl font-bold mb-1 ${environmental.overallRiskScore >= 70 ? "text-red-400" : environmental.overallRiskScore >= 40 ? "text-amber-400" : "text-emerald-400"}`}>
                  {environmental.overallRiskScore}
                </div>
                <div className="text-white/35 text-xs">Overall Risk Score</div>
                <div className="w-full bg-white/5 rounded-full h-1.5 mt-3 overflow-hidden">
                  <div className={`h-full rounded-full ${environmental.overallRiskScore >= 70 ? "bg-red-400" : environmental.overallRiskScore >= 40 ? "bg-amber-400" : "bg-emerald-400"}`}
                    style={{ width: `${environmental.overallRiskScore}%` }} />
                </div>
              </div>
              <div className="md:col-span-2 bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-2">Insurance Impact</div>
                <p className="text-white/65 text-sm leading-relaxed mb-3">{environmental.insuranceImpact}</p>
                <div className="text-xs text-white/40 uppercase tracking-widest mb-2">Top Concerns</div>
                <div className="flex flex-wrap gap-2">
                  {environmental.topConcerns.map((c, i) => (
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-white/60">{c}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Hazard grid */}
            <div className="grid md:grid-cols-2 gap-4">
              {environmental.hazards.map(h => (
                <div key={h.name} className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-2xl shrink-0">{h.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-white font-medium">{h.name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${HAZARD_COLOR[h.level]}`}>{h.level}</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1 overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${h.level === "None" ? "bg-white/20" : h.level === "Low" ? "bg-emerald-400" : h.level === "Moderate" ? "bg-amber-400" : "bg-red-400"}`}
                          style={{ width: `${HAZARD_BAR[h.level]}%` }} />
                      </div>
                    </div>
                  </div>
                  <p className="text-white/45 text-xs leading-relaxed mb-2">{h.detail}</p>
                  <div className="flex items-start gap-1.5 text-xs text-[#2E86AB]">
                    <span className="shrink-0">→</span><span>{h.action}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CHECKLIST TAB ── */}
        {activeTab === "checklist" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Due Diligence Checklist · {report.dueDiligencePeriodDays}-Day Period</div>
              {report.checklist.map((task, i) => {
                const done = checkedTasks[task.task];
                return (
                  <button key={i} onClick={() => setCheckedTasks(p => ({ ...p, [task.task]: !p[task.task] }))}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${done ? "bg-white/[0.02] border-white/5 opacity-60" : "bg-white/[0.02] border-white/5 hover:border-white/15"}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${done ? "border-emerald-400 bg-emerald-400" : "border-white/20"}`}>
                        {done && <span className="text-black text-[10px] font-bold">✓</span>}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm ${done ? "line-through text-white/30" : "text-white"}`}>{task.task}</span>
                          {task.critical && !done && (
                            <span className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 rounded-full">Critical</span>
                          )}
                        </div>
                        <div className="text-white/35 text-xs mt-0.5">
                          {task.daysFromAcceptance === -1 ? "Day before closing" : `Day ${task.daysFromAcceptance} from acceptance`}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4">
              {/* Progress */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Progress</div>
                <div className="text-3xl font-bold text-white mb-1">
                  {Object.values(checkedTasks).filter(Boolean).length} / {report.checklist.length}
                </div>
                <div className="text-white/35 text-xs mb-3">Tasks completed</div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <div className="h-full rounded-full bg-[#2E86AB] transition-all"
                    style={{ width: `${(Object.values(checkedTasks).filter(Boolean).length / report.checklist.length) * 100}%` }} />
                </div>
              </div>

              {/* Key dates */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Key Milestones</div>
                <div className="space-y-3">
                  {[
                    { day: "Day 1–2", label: "Order all inspections", note: "Inspector availability fills fast" },
                    { day: "Day 3–5", label: "Review inspection reports", note: "Leave time for specialist follow-ups" },
                    { day: "Day 6–8", label: "Submit repair request", note: "Negotiate before DD period expires" },
                    { day: "Day 10", label: "DD period expires", note: "Earnest money goes hard after this" },
                  ].map(m => (
                    <div key={m.day} className="flex gap-3 items-start">
                      <div className="bg-[#2E86AB]/20 text-[#2E86AB] text-[10px] font-mono px-2 py-1 rounded shrink-0 mt-0.5">{m.day}</div>
                      <div>
                        <div className="text-white text-sm">{m.label}</div>
                        <div className="text-white/35 text-xs">{m.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Link href={`/offer/${property.id}`}
                className="block w-full text-center bg-[#2E86AB] hover:bg-[#247496] text-white font-semibold py-3 rounded-xl transition-all text-sm">
                Build Offer Strategy →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
