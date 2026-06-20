"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateClimateReport, RiskLevel } from "@/lib/climate";

const RISK_STYLE: Record<RiskLevel, string> = {
  Minimal: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  Low: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Moderate: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  High: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  Severe: "text-red-400 border-red-500/30 bg-red-500/10",
  Extreme: "text-red-600 border-red-600/30 bg-red-600/10",
};

const RISK_BAR: Record<RiskLevel, string> = {
  Minimal: "bg-emerald-400",
  Low: "bg-[#2E86AB]",
  Moderate: "bg-amber-400",
  High: "bg-orange-400",
  Severe: "bg-red-400",
  Extreme: "bg-red-600",
};

export default function ClimatePage() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <div className="flex gap-4 text-sm text-white/40">
            <Link href="/due-diligence" className="hover:text-white/70 transition-colors">Due Diligence</Link>
            <Link href="/investment" className="hover:text-white/70 transition-colors">Investment</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 13 · Climate Risk</div>
          <h1 className="text-3xl font-bold mb-2">Climate Risk Intelligence</h1>
          <p className="text-white/50 max-w-xl">
            Flood, wildfire, hurricane, and heat risk scoring. FEMA zone analysis, insurance market trends, 2050 climate projections, resilience upgrades, and property value impact scenarios.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const report = generateClimateReport(p);

            return (
              <Link key={p.id} href={`/climate/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">

                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div>
                      <div className="text-white font-bold text-lg">{report.overallRiskScore}<span className="text-white/40 font-normal text-xs">/100</span></div>
                      <div className="text-white/40 text-[10px]">Risk Score</div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${RISK_STYLE[report.overallRiskLevel]}`}>
                      {report.overallRiskLevel}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd/{p.baths}ba</div>
                </div>

                {/* Risk score bar */}
                <div className="mb-3">
                  <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                    <div className={`h-full rounded-full ${RISK_BAR[report.overallRiskLevel]}`} style={{ width: `${report.overallRiskScore}%` }} />
                  </div>
                </div>

                {/* Top hazards */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {report.primaryHazards.slice(0, 4).map(h => (
                    <span key={h.hazard} className={`text-[10px] px-1.5 py-0.5 rounded-full border ${RISK_STYLE[h.level]}`}>
                      {h.hazard}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">
                    Insurance est. ${Math.round(report.totalInsuranceEst / 100) * 100 / 1000}K/yr
                    {report.floodDetail.requiredInsurance && " · Flood req'd"}
                  </span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Risk Report →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
