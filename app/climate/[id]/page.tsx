"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateClimateReport, RiskLevel } from "@/lib/climate";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }

const RISK_STYLE: Record<RiskLevel, string> = {
  Minimal: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  Low: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Moderate: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  High: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  Severe: "text-red-400 border-red-500/30 bg-red-500/10",
  Extreme: "text-red-600 border-red-600/30 bg-red-600/10",
};

const RISK_TEXT: Record<RiskLevel, string> = {
  Minimal: "text-emerald-400", Low: "text-[#2E86AB]", Moderate: "text-amber-400",
  High: "text-orange-400", Severe: "text-red-400", Extreme: "text-red-600",
};

const RISK_BAR: Record<RiskLevel, string> = {
  Minimal: "bg-emerald-400", Low: "bg-[#2E86AB]", Moderate: "bg-amber-400",
  High: "bg-orange-400", Severe: "bg-red-400", Extreme: "bg-red-600",
};

const TREND_STYLE: Record<string, string> = {
  Improving: "text-emerald-400",
  Stable: "text-white/50",
  Worsening: "text-amber-400",
  "Rapidly Worsening": "text-red-400",
};

const TREND_ICON: Record<string, string> = {
  Improving: "↓", Stable: "→", Worsening: "↑", "Rapidly Worsening": "↑↑",
};

const PRIORITY_STYLE: Record<string, string> = {
  Critical: "text-red-400 border-red-500/30 bg-red-500/10",
  High: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  Medium: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "Nice-to-Have": "text-white/40 border-white/10 bg-white/5",
};

export default function ClimateDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);
  const [activeTab, setActiveTab] = useState<"hazards" | "flood" | "insurance" | "resilience" | "projections">("hazards");

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🌡</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/climate" className="text-[#2E86AB] hover:underline">← Back to Climate Risk</Link>
        </div>
      </div>
    );
  }

  const report = generateClimateReport(property);

  const tabs = [
    { id: "hazards", label: "Hazard Scores" },
    { id: "flood", label: "Flood & Wildfire" },
    { id: "insurance", label: "Insurance Impact" },
    { id: "resilience", label: "Resilience Upgrades" },
    { id: "projections", label: "2050 Projections" },
  ] as const;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/climate" className="text-white/40 text-sm hover:text-white/70 transition-colors">← Climate Risk</Link>
          <div className="ml-auto">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${RISK_STYLE[report.overallRiskLevel]}`}>
              {report.overallRiskLevel} Risk · {report.overallRiskScore}/100
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-52 rounded-xl shrink-0 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <div className={`text-4xl font-bold ${RISK_TEXT[report.overallRiskLevel]}`}>{report.overallRiskScore}</div>
                <div className="text-white/40 text-xs">out of 100</div>
              </div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · Built {property.yearBuilt}</p>

              {/* Risk score bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-white/30">Composite Climate Risk Score</span>
                  <span className={RISK_TEXT[report.overallRiskLevel]}>{report.overallRiskLevel}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${RISK_BAR[report.overallRiskLevel]}`} style={{ width: `${report.overallRiskScore}%` }} />
                </div>
                <div className="flex justify-between text-[10px] text-white/20 mt-1">
                  <span>0 · Minimal</span><span>25 · Low</span><span>45 · Moderate</span><span>65 · High</span><span>100 · Extreme</span>
                </div>
              </div>

              {/* Hazard pills */}
              <div className="flex flex-wrap gap-2">
                {report.primaryHazards.map(h => (
                  <div key={h.hazard} className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${RISK_STYLE[h.level]}`}>
                    <span>{h.hazard}</span>
                    <span className="opacity-60">{h.score}</span>
                    <span className={TREND_STYLE[h.trend]}>{TREND_ICON[h.trend]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Insurance KPIs */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-48">
              {[
                { label: "Annual Insurance", value: fmt(report.totalInsuranceEst), color: "text-amber-400" },
                { label: "FEMA Zone", value: report.floodDetail.femaZone, color: report.floodDetail.requiredInsurance ? "text-red-400" : "text-emerald-400" },
                { label: "Flood Required", value: report.floodDetail.requiredInsurance ? "Yes" : "No", color: report.floodDetail.requiredInsurance ? "text-red-400" : "text-emerald-400" },
                { label: "30-Yr Flood Risk", value: `${report.floodDetail.thirtyYearFloodChance}%`, color: report.floodDetail.thirtyYearFloodChance > 15 ? "text-orange-400" : "text-amber-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                  <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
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

        {/* ── HAZARD SCORES ── */}
        {activeTab === "hazards" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              {report.primaryHazards.map(h => (
                <div key={h.hazard} className={`bg-white/[0.02] border rounded-2xl p-5 ${h.level === "Severe" || h.level === "Extreme" ? "border-red-500/15" : h.level === "High" ? "border-orange-500/15" : "border-white/5"}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-white font-semibold">{h.hazard}</h3>
                      <div className="text-white/35 text-xs mt-0.5">{h.annualProbability}% annual probability</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-3xl font-bold ${RISK_TEXT[h.level]}`}>{h.score}</div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${RISK_STYLE[h.level]}`}>{h.level}</span>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden mb-3">
                    <div className={`h-full rounded-full ${RISK_BAR[h.level]}`} style={{ width: `${h.score}%` }} />
                  </div>

                  <div className="flex items-center gap-2 mb-3 text-xs">
                    <span className="text-white/30">Trend:</span>
                    <span className={TREND_STYLE[h.trend]}>{TREND_ICON[h.trend]} {h.trend}</span>
                  </div>

                  <p className="text-white/45 text-xs leading-relaxed mb-3">{h.notes}</p>

                  <div>
                    <div className="text-white/25 text-[10px] mb-1.5">Historical context</div>
                    <div className="flex flex-wrap gap-1">
                      {h.historicalEvents.map(e => (
                        <span key={e} className="text-[10px] text-white/35 border border-white/8 bg-white/5 px-2 py-0.5 rounded-full">{e}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Property value impact */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Property Value Impact Scenarios</div>
              </div>
              {report.propertyValueImpacts.map((s, i) => (
                <div key={i} className="px-5 py-4 border-b border-white/[0.03] last:border-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white/80 text-sm font-medium">{s.scenario}</span>
                        <span className="text-white/25 text-[10px]">{s.timeframe}</span>
                      </div>
                      <p className="text-white/40 text-xs leading-relaxed">{s.notes}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-xl font-bold ${s.estimatedImpact >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {s.estimatedImpact >= 0 ? "+" : ""}{s.estimatedImpact}%
                      </div>
                      <div className="text-white/25 text-[10px]">{s.probability}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── FLOOD & WILDFIRE ── */}
        {activeTab === "flood" && (
          <div className="space-y-5">
            {/* Flood */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                <div className="text-xs text-white/40 uppercase tracking-widest">Flood Risk — FEMA Zone {report.floodDetail.femaZone}</div>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${report.floodDetail.requiredInsurance ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"}`}>
                  {report.floodDetail.requiredInsurance ? "Insurance Required" : "Insurance Optional"}
                </span>
              </div>

              <div className="p-5">
                <div className="bg-white/[0.03] rounded-xl p-4 mb-4 border border-white/5">
                  <div className="text-xs text-white/30 mb-1">Zone Description</div>
                  <div className="text-white/70 text-sm">{report.floodDetail.zoneName}</div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
                  {[
                    { label: "Annual Flood Chance", value: `${report.floodDetail.annualFloodChance}%`, color: report.floodDetail.annualFloodChance >= 1 ? "text-red-400" : "text-emerald-400" },
                    { label: "30-Year Flood Chance", value: `${report.floodDetail.thirtyYearFloodChance}%`, color: report.floodDetail.thirtyYearFloodChance >= 15 ? "text-orange-400" : "text-amber-400" },
                    { label: "Base Flood Elevation", value: report.floodDetail.baseFloodElevation ? `${report.floodDetail.baseFloodElevation} ft` : "N/A", color: "text-white" },
                    { label: "Est. Annual Premium", value: fmt(report.floodDetail.annualPremiumEst), color: "text-amber-400" },
                  ].map(s => (
                    <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                      <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                      <div className="text-white/25 text-[10px] mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { label: "Sea Level Rise Risk", value: report.floodDetail.seaLevelRiseRisk, color: report.floodDetail.seaLevelRiseRisk === "High" ? "text-red-400" : report.floodDetail.seaLevelRiseRisk === "Moderate" ? "text-amber-400" : "text-emerald-400" },
                    { label: "Storm Surge Risk", value: report.floodDetail.stormSurgeRisk, color: report.floodDetail.stormSurgeRisk === "High" ? "text-red-400" : report.floodDetail.stormSurgeRisk === "Moderate" ? "text-amber-400" : "text-emerald-400" },
                    { label: "Flood Risk by 2050", value: `+${report.floodDetail.projectedChangePct}% increase`, color: "text-orange-400" },
                  ].map(s => (
                    <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 border border-white/5">
                      <div className="text-white/30 text-xs mb-1">{s.label}</div>
                      <div className={`font-semibold ${s.color}`}>{s.value}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid md:grid-cols-2 gap-3">
                  {[
                    { label: "NFIP Available", value: report.floodDetail.nfipAvailable },
                    { label: "Private Market Available", value: report.floodDetail.privateMktAvailable },
                  ].map(s => (
                    <div key={s.label} className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border ${s.value ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400" : "border-red-500/20 bg-red-500/5 text-red-400"}`}>
                      <span>{s.value ? "✓" : "✕"}</span><span>{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Wildfire */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                <div className="text-xs text-white/40 uppercase tracking-widest">Wildfire Risk — FHSZ: {report.wildfireDetail.fhsz}</div>
                {report.wildfireDetail.wuiZone && (
                  <span className="text-xs text-orange-400 border border-orange-500/30 bg-orange-500/10 px-2 py-0.5 rounded-full">Wildland-Urban Interface</span>
                )}
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                  {[
                    { label: "Fire Hazard Zone", value: report.wildfireDetail.fhsz, color: report.wildfireDetail.fhsz === "Extreme" || report.wildfireDetail.fhsz === "Very High" ? "text-red-400" : report.wildfireDetail.fhsz === "High" ? "text-orange-400" : report.wildfireDetail.fhsz === "Moderate" ? "text-amber-400" : "text-emerald-400" },
                    { label: "Ember Risk", value: report.wildfireDetail.emberRisk, color: report.wildfireDetail.emberRisk === "High" ? "text-red-400" : report.wildfireDetail.emberRisk === "Moderate" ? "text-amber-400" : "text-emerald-400" },
                    { label: "Fire Dept Distance", value: `${report.wildfireDetail.fireDepartmentDistance} mi`, color: report.wildfireDetail.fireDepartmentDistance > 4 ? "text-red-400" : "text-emerald-400" },
                    { label: "Vegetation Density", value: report.wildfireDetail.vegetationDensity, color: report.wildfireDetail.vegetationDensity === "Very High" ? "text-red-400" : report.wildfireDetail.vegetationDensity === "High" ? "text-orange-400" : "text-emerald-400" },
                  ].map(s => (
                    <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                      <div className={`text-xl font-bold leading-tight ${s.color}`}>{s.value}</div>
                      <div className="text-white/25 text-[10px] mt-1">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-3 mb-4">
                  {[
                    { label: "Hydrant Access", value: report.wildfireDetail.hydrantAccess },
                    { label: "Defensible Space Present", value: report.wildfireDetail.defensibleSpace },
                  ].map(s => (
                    <div key={s.label} className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg border ${s.value ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400" : "border-red-500/20 bg-red-500/5 text-red-400"}`}>
                      <span>{s.value ? "✓" : "✕"}</span><span>{s.label}</span>
                    </div>
                  ))}
                </div>

                <p className="text-white/50 text-xs leading-relaxed">{report.wildfireDetail.notes}</p>
              </div>
            </div>
          </div>
        )}

        {/* ── INSURANCE IMPACT ── */}
        {activeTab === "insurance" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5">
              {report.insuranceImpacts.map(ins => (
                <div key={ins.category} className={`bg-white/[0.02] border rounded-2xl p-5 ${ins.trend === "Crisis" ? "border-red-500/15" : ins.trend === "Rapid Rise" ? "border-orange-500/15" : "border-white/5"}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-white font-semibold text-sm">{ins.category}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${ins.trend === "Crisis" ? "text-red-400 border-red-500/30 bg-red-500/10" : ins.trend === "Rapid Rise" ? "text-orange-400 border-orange-500/30 bg-orange-500/10" : ins.trend === "Rising" ? "text-amber-400 border-amber-500/30 bg-amber-500/10" : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"}`}>
                      {ins.trend}
                    </span>
                  </div>

                  {/* Premium timeline */}
                  <div className="space-y-2 mb-4">
                    {[
                      { label: "Today (est.)", value: ins.currentAnnualEst, color: "text-white" },
                      { label: "2030 (projected)", value: ins.projectedAnnualEst2030, color: "text-amber-400" },
                      { label: "2040 (projected)", value: ins.projectedAnnualEst2040, color: "text-red-400" },
                    ].map(r => (
                      <div key={r.label}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white/40">{r.label}</span>
                          <span className={`font-medium ${r.color}`}>{fmt(r.value)}/yr</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                          <div className="h-full rounded-full bg-amber-400/50" style={{ width: `${Math.min(95, (r.value / ins.projectedAnnualEst2040) * 95)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mb-3">
                    <div className="text-white/30 text-xs mb-1">Availability Risk</div>
                    <div className={`text-sm font-medium ${ins.availabilityRisk === "May Become Unavailable" || ins.availabilityRisk === "Difficult" ? "text-red-400" : ins.availabilityRisk === "Reduced Options" ? "text-amber-400" : "text-emerald-400"}`}>
                      {ins.availabilityRisk}
                    </div>
                  </div>

                  <p className="text-white/40 text-xs leading-relaxed">{ins.notes}</p>
                </div>
              ))}
            </div>

            {/* Total cost */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Total Insurance Cost Projection</div>
              <div className="grid grid-cols-3 gap-4 text-center mb-4">
                {[
                  { label: "Today", value: fmt(report.totalInsuranceEst), color: "text-white" },
                  { label: "2030", value: fmt(Math.round(report.insuranceImpacts.reduce((s, i) => s + i.projectedAnnualEst2030, 0))), color: "text-amber-400" },
                  { label: "2040", value: fmt(Math.round(report.insuranceImpacts.reduce((s, i) => s + i.projectedAnnualEst2040, 0))), color: "text-red-400" },
                ].map(s => (
                  <div key={s.label}>
                    <div className={`text-3xl font-bold mb-1 ${s.color}`}>{s.value}</div>
                    <div className="text-white/30 text-xs">Est. {s.label}</div>
                  </div>
                ))}
              </div>
              <div className="text-xs text-white/25 border-t border-white/5 pt-3 leading-relaxed">
                Projected costs assume continued climate trends and regulatory changes. Actual premiums depend on insurer, property improvements, deductible selection, and policy bundling. Always get 3+ quotes annually.
              </div>
            </div>
          </div>
        )}

        {/* ── RESILIENCE UPGRADES ── */}
        {activeTab === "resilience" && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              {report.resilienceUpgrades.map(u => (
                <div key={u.upgrade} className="bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-2xl p-5 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-medium ${PRIORITY_STYLE[u.priority]}`}>{u.priority}</span>
                        <span className="text-white/30 text-[10px] border border-white/10 bg-white/5 px-1.5 py-0.5 rounded-full">{u.category}</span>
                        {u.diy && <span className="text-[#2E86AB] text-[10px] border border-[#2E86AB]/30 bg-[#2E86AB]/10 px-1.5 py-0.5 rounded-full">DIY possible</span>}
                      </div>
                      <h3 className="text-white font-medium text-sm">{u.upgrade}</h3>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <div className="text-white font-bold">{fmt(u.estimatedCost)}</div>
                      <div className="text-white/25 text-[10px]">est. cost</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-3 text-center text-xs">
                    <div className="bg-white/[0.03] rounded-lg p-2">
                      <div className="text-emerald-400 font-medium">{u.annualSavings > 0 ? fmt(u.annualSavings) : "—"}</div>
                      <div className="text-white/25 text-[10px]">Annual Savings</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2">
                      <div className="text-[#2E86AB] font-medium">{u.paybackYears < 50 ? `${u.paybackYears} yrs` : "Long-term"}</div>
                      <div className="text-white/25 text-[10px]">Payback</div>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-2">
                      <div className="text-amber-400 font-medium">{u.insuranceDiscount > 0 ? `${u.insuranceDiscount}%` : "—"}</div>
                      <div className="text-white/25 text-[10px]">Ins. Discount</div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {u.hazardsAddressed.map(h => (
                      <span key={h} className="text-[10px] text-white/40 border border-white/8 bg-white/5 px-1.5 py-0.5 rounded-full">{h}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Total upgrade summary */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-3">Resilience Investment Summary</div>
              <div className="grid grid-cols-3 gap-4 text-center">
                {(() => {
                  const critical = report.resilienceUpgrades.filter(u => u.priority === "Critical" || u.priority === "High");
                  const totalCost = critical.reduce((s, u) => s + u.estimatedCost, 0);
                  const totalSavings = critical.reduce((s, u) => s + u.annualSavings, 0);
                  const totalDiscount = critical.reduce((s, u) => s + u.insuranceDiscount, 0) / critical.length;
                  return [
                    { label: "Critical + High Priority Cost", value: fmt(totalCost), color: "text-amber-400" },
                    { label: "Annual Savings (projected)", value: fmt(totalSavings), color: "text-emerald-400" },
                    { label: "Avg Insurance Discount", value: `${Math.round(totalDiscount)}%`, color: "text-[#2E86AB]" },
                  ].map(s => (
                    <div key={s.label}>
                      <div className={`text-2xl font-bold mb-1 ${s.color}`}>{s.value}</div>
                      <div className="text-white/30 text-xs">{s.label}</div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ── 2050 PROJECTIONS ── */}
        {activeTab === "projections" && (
          <div className="space-y-5">
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                <div className="text-xs text-white/40 uppercase tracking-widest">Climate Projections for {property.city}, {property.state}</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Metric", "Today", "2030", "2050", "Trend", "Source"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.climateProjections.map(proj => (
                      <tr key={proj.metric} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                        <td className="px-4 py-3 text-white/80 font-medium text-xs">{proj.metric}</td>
                        <td className="px-4 py-3 text-white/50 text-xs">{proj.baseline}</td>
                        <td className="px-4 py-3 text-amber-400 text-xs">{proj.projected2030}</td>
                        <td className="px-4 py-3 text-orange-400 text-xs font-medium">{proj.projected2050}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${TREND_STYLE[proj.trend]}`}>{TREND_ICON[proj.trend]} {proj.trend}</span>
                        </td>
                        <td className="px-4 py-3 text-white/25 text-[10px]">{proj.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
                <div className="text-[#2E86AB] font-medium mb-2">Free Climate Risk Resources</div>
                <div className="space-y-1.5">
                  {[
                    "First Street Foundation — RiskFactor.com (property-level flood, fire, heat, wind)",
                    "FEMA Flood Map Service Center — msc.fema.gov (official FEMA flood zones)",
                    "ClimateCheck.com — climate risk scores and future projections",
                    "NOAA Climate Explorer — coast.noaa.gov (sea level rise visualization)",
                    "California FHSZ Map — osfm.fire.ca.gov (wildfire zones)",
                  ].map(r => (
                    <div key={r} className="flex items-start gap-1.5">
                      <span className="text-[#2E86AB] shrink-0">→</span><span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
                <div className="text-amber-400 font-medium mb-2">Climate Risk Disclosure Laws</div>
                <div className="space-y-1.5">
                  {[
                    "CA, NJ, NY: Sellers must disclose known flood history and FHSZ designation",
                    "FL: Must disclose flood zone status and flood insurance claims",
                    "TX: Requires disclosure of previous flooding history in seller's disclosure",
                    "Many states: No mandatory disclosure — buyer must conduct own due diligence",
                    "Always order a natural hazard disclosure report from a third-party provider",
                  ].map(r => (
                    <div key={r} className="flex items-start gap-1.5">
                      <span className="text-amber-400 shrink-0">•</span><span>{r}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
