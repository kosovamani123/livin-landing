"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateLegacyReport } from "@/lib/legacy";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

export default function LegacyPage() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <div className="flex gap-4 text-sm text-white/40">
            <Link href="/tax" className="hover:text-white/70 transition-colors">Wealth & Tax</Link>
            <Link href="/investment" className="hover:text-white/70 transition-colors">Investment</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 15 · Exit & Legacy</div>
          <h1 className="text-3xl font-bold mb-2">Exit & Legacy Planner</h1>
          <p className="text-white/50 max-w-xl">
            Estate tax exposure, transfer strategies (GRAT, IDGT, LLC gifting), installment sales, charitable giving, entity structuring, and multi-generational wealth transfer timelines.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const report = generateLegacyReport(p);
            const { estateOverview: e } = report;
            const urgencyColor = e.estimatedEstateTax > 0 ? "text-red-400 border-red-500/30 bg-red-500/10" :
              e.stateLevelExposure ? "text-amber-400 border-amber-500/30 bg-amber-500/10" :
              "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
            const urgencyLabel = e.estimatedEstateTax > 0 ? "Estate Tax Exposure" : e.stateLevelExposure ? "State Exposure" : "Below Threshold";

            return (
              <Link key={p.id} href={`/legacy/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">

                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div>
                      <div className="text-white font-bold text-lg">{fmtK(e.stepUpBasisBenefit)}</div>
                      <div className="text-white/40 text-[10px]">step-up basis benefit</div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${urgencyColor}`}>
                      {urgencyLabel}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd/{p.baths}ba</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-white">{fmtK(e.grossEstateValue)}</div>
                    <div className="text-[10px] text-white/35">Est. Estate</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${e.estimatedEstateTax > 0 ? "text-red-400" : "text-emerald-400"}`}>
                      {e.estimatedEstateTax > 0 ? fmt(e.estimatedEstateTax) : "None"}
                    </div>
                    <div className="text-[10px] text-white/35">Estate Tax</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-amber-400">{fmtK(e.unrealizedGain)}</div>
                    <div className="text-[10px] text-white/35">Unrealized Gain</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">{report.topRecommendation} · {report.exitScenarios.length} exit paths</span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Legacy Plan →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
