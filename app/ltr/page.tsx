"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateLTRReport } from "@/lib/ltr";

function fmtK(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

export default function LTRPage() {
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
            <Link href="/str" className="hover:text-white/70 transition-colors">STR Engine</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 11 · Long-Term Rental OS</div>
          <h1 className="text-3xl font-bold mb-2">Long-Term Rental OS</h1>
          <p className="text-white/50 max-w-xl">
            Market rent analysis, tenant screening tiers, lease structuring, vacancy modeling, 10-year rent growth projections, and property management comparison. Select a property to run the analysis.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const report = generateLTRReport(p);

            return (
              <Link key={p.id} href={`/ltr/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">

                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-white font-bold text-lg">${report.marketRent.toLocaleString()}<span className="text-white/50 font-normal text-xs">/mo</span></div>
                    <div className="text-right">
                      <div className="text-xs text-white/60">${report.rentRangeMin.toLocaleString()}–${report.rentRangeMax.toLocaleString()}</div>
                      <div className="text-[10px] text-white/30">rent range</div>
                    </div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd/{p.baths}ba</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${report.grossYield >= 7 ? "text-emerald-400" : report.grossYield >= 5.5 ? "text-amber-400" : "text-red-400"}`}>{report.grossYield}%</div>
                    <div className="text-[10px] text-white/35">Gross Yield</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${report.netYield >= 4 ? "text-emerald-400" : report.netYield >= 2 ? "text-amber-400" : "text-red-400"}`}>{report.netYield}%</div>
                    <div className="text-[10px] text-white/35">Net Yield</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${report.cashOnCash >= 4 ? "text-emerald-400" : report.cashOnCash >= 0 ? "text-amber-400" : "text-red-400"}`}>{report.cashOnCash}%</div>
                    <div className="text-[10px] text-white/35">Cash-on-Cash</div>
                  </div>
                </div>

                {/* Rent range bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-[10px] text-white/25 mb-1">
                    <span>${report.rentRangeMin.toLocaleString()}</span>
                    <span className="text-[#2E86AB]">▲ ${report.marketRent.toLocaleString()}</span>
                    <span>${report.rentRangeMax.toLocaleString()}</span>
                  </div>
                  <div className="relative w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="absolute inset-y-0 bg-white/10 rounded-full" style={{ left: "0%", right: "0%" }} />
                    <div className="absolute inset-y-0 bg-[#2E86AB] w-1 rounded-full" style={{ left: `${((report.marketRent - report.rentRangeMin) / (report.rentRangeMax - report.rentRangeMin)) * 100}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">
                    NOI {fmtK(report.noi)} · {report.vacancyAnalysis.riskLevel} vacancy risk
                  </span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Rental Analysis →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
