"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateSTRReport } from "@/lib/str";

function fmtK(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

const REG_STYLE: Record<string, string> = {
  Permitted: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "License Required": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  Restricted: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  Prohibited: "text-red-400 border-red-500/30 bg-red-500/10",
  "Pending Legislation": "text-purple-400 border-purple-500/30 bg-purple-500/10",
};

export default function STRPage() {
  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <div className="flex gap-4 text-sm text-white/40">
            <Link href="/investment" className="hover:text-white/70 transition-colors">Investment</Link>
            <Link href="/homeownership" className="hover:text-white/70 transition-colors">Home OS</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 10 · STR Engine</div>
          <h1 className="text-3xl font-bold mb-2">Short-Term Rental Engine</h1>
          <p className="text-white/50 max-w-xl">
            Airbnb & VRBO revenue projections, seasonal pricing strategy, platform comparison, regulatory compliance, and STR vs LTR analysis. Select a property to run the numbers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const report = generateSTRReport(p);

            return (
              <Link key={p.id} href={`/str/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">
                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-white font-bold text-lg">{fmtK(report.annualGrossRevenue)}<span className="text-white/50 font-normal text-xs">/yr</span></div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${REG_STYLE[report.regulation.status]}`}>
                      {report.regulation.status}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd/{p.baths}ba</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-[#2E86AB]">${report.baseADR}</div>
                    <div className="text-[10px] text-white/35">ADR</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${report.blendedOccupancy >= 70 ? "text-emerald-400" : report.blendedOccupancy >= 55 ? "text-amber-400" : "text-red-400"}`}>
                      {report.blendedOccupancy}%
                    </div>
                    <div className="text-[10px] text-white/35">Occupancy</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${report.capRate >= 5 ? "text-emerald-400" : report.capRate >= 3 ? "text-amber-400" : "text-red-400"}`}>
                      {report.capRate}%
                    </div>
                    <div className="text-[10px] text-white/35">Cap Rate</div>
                  </div>
                </div>

                {/* Season strip */}
                <div className="flex gap-0.5 rounded-lg overflow-hidden mb-3 h-1.5">
                  {report.seasons.map(s => (
                    <div key={s.name} style={{ width: `${(s.months.length / 12) * 100}%`, backgroundColor: s.color }} />
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">
                    NOI {fmtK(report.noi)} · {report.vsLTR.strPremiumPct > 0 ? "+" : ""}{report.vsLTR.strPremiumPct}% vs LTR
                  </span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">STR Analysis →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
