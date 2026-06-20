"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateForeclosureReport } from "@/lib/foreclosure";

function fmtK(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

const DISTRESS_STYLE: Record<string, string> = {
  Foreclosure: "text-red-400 border-red-500/30 bg-red-500/10",
  "Short Sale": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  REO: "text-orange-400 border-orange-500/30 bg-orange-500/10",
  "Tax Lien": "text-purple-400 border-purple-500/30 bg-purple-500/10",
  Probate: "text-blue-400 border-blue-500/30 bg-blue-500/10",
  "Divorce Sale": "text-pink-400 border-pink-500/30 bg-pink-500/10",
  "Fire Damage": "text-red-500 border-red-600/30 bg-red-600/10",
  "Vacant/Abandoned": "text-gray-400 border-gray-500/30 bg-gray-500/10",
};

const REC_STYLE: Record<string, string> = {
  "Strong Buy": "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "Buy": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  "Proceed with Caution": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "Pass": "text-red-400 border-red-500/30 bg-red-500/10",
};

export default function ForeclosurePage() {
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
            <Link href="/ltr" className="hover:text-white/70 transition-colors">LTR OS</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 12 · Distressed Properties</div>
          <h1 className="text-3xl font-bold mb-2">Foreclosure & Distressed Properties</h1>
          <p className="text-white/50 max-w-xl">
            Lien analysis, title issues, repair scoping, ARV modeling, auction bid strategy, and full due diligence checklists for pre-foreclosure, REO, short sales, and tax liens.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const report = generateForeclosureReport(p);

            return (
              <Link key={p.id} href={`/foreclosure/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">

                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div>
                      <div className="text-white font-bold text-lg">{fmtK(report.listPrice)}</div>
                      <div className="text-white/50 text-xs line-through">{fmtK(report.estimatedMarketValue)}</div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${DISTRESS_STYLE[report.distressType] ?? "text-white/50 border-white/20"}`}>
                      {report.distressType}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd/{p.baths}ba</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-emerald-400">{report.discountToPricePercent}%</div>
                    <div className="text-[10px] text-white/35">Discount</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-amber-400">{fmtK(report.repairLow)}+</div>
                    <div className="text-[10px] text-white/35">Repairs</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${report.arv.flipROIHigh >= 20 ? "text-emerald-400" : report.arv.flipROIHigh >= 10 ? "text-amber-400" : "text-red-400"}`}>
                      {report.arv.flipROIHigh}%
                    </div>
                    <div className="text-[10px] text-white/35">Max ROI</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${REC_STYLE[report.arv.recommendation]}`}>
                    {report.arv.recommendation}
                  </span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Analyze Deal →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
