"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateInspection, generateEnvironmental } from "@/lib/duediligence";

const RISK_STYLE: Record<string, string> = {
  High: "text-red-400 border-red-500/30 bg-red-500/10",
  Moderate: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Low: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
};

function fmt(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

export default function DueDiligencePage() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <div className="flex gap-4 text-sm text-white/40">
            <Link href="/discover" className="hover:text-white/70 transition-colors">Discovery</Link>
            <Link href="/financial" className="hover:text-white/70 transition-colors">Readiness</Link>
            <Link href="/neighborhood" className="hover:text-white/70 transition-colors">Neighborhoods</Link>
            <Link href="/offer" className="hover:text-white/70 transition-colors">Offer AI</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 5 · Due Diligence Suite</div>
          <h1 className="text-3xl font-bold mb-2">Due Diligence Suite</h1>
          <p className="text-white/50 max-w-xl">Full property risk intelligence — inspection analysis, CLUE claims history, title search, and environmental hazard flags. Select a property to begin.</p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const inspection = generateInspection(p);
            const env = generateEnvironmental(p);
            const highEnvHazards = env.hazards.filter(h => h.level === "High" || h.level === "Very High").length;

            return (
              <Link key={p.id} href={`/due-diligence/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">
                {/* Image */}
                <div className="h-28 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-white font-bold text-lg">{fmt(p.price)}</div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${RISK_STYLE[inspection.overallRisk]}`}>
                      {inspection.overallRisk} Risk
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · Built {p.yearBuilt}</div>
                </div>

                {/* Quick stats */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-white">{inspection.criticalCount + inspection.majorCount}</div>
                    <div className="text-[10px] text-white/35">Issues</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-white">{fmt(inspection.totalCost)}</div>
                    <div className="text-[10px] text-white/35">Repair Est.</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${highEnvHazards > 0 ? "text-amber-400" : "text-emerald-400"}`}>{highEnvHazards}</div>
                    <div className="text-[10px] text-white/35">Env. Flags</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    {inspection.criticalCount > 0 && (
                      <span className="text-[10px] text-red-400 border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 rounded-full">
                        {inspection.criticalCount} Critical
                      </span>
                    )}
                    {inspection.majorCount > 0 && (
                      <span className="text-[10px] text-amber-400 border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                        {inspection.majorCount} Major
                      </span>
                    )}
                  </div>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Full Report →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
