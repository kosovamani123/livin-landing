"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateTaxReport } from "@/lib/tax";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }

const OWNERSHIP_STYLE: Record<string, string> = {
  "Primary Residence": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  "Investment": "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "Second Home": "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "Short-Term Rental": "text-purple-400 border-purple-500/30 bg-purple-500/10",
};

export default function TaxPage() {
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
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 14 · Wealth & Tax</div>
          <h1 className="text-3xl font-bold mb-2">Wealth & Tax Engine</h1>
          <p className="text-white/50 max-w-xl">
            Depreciation schedules, capital gains modeling, 1031 exchange planning, property tax appeals, Section 121 exclusion, QBI deduction, and 10-year wealth-building projections.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const report = generateTaxReport(p);

            return (
              <Link key={p.id} href={`/tax/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">

                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div>
                      <div className="text-white font-bold text-lg">{fmt(report.estimatedAnnualTaxSavings)}</div>
                      <div className="text-white/40 text-[10px]">est. annual tax savings</div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${OWNERSHIP_STYLE[report.ownershipType]}`}>
                      {report.ownershipType}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd/{p.baths}ba</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-amber-400">{fmt(report.propertyTax.netAnnualTax)}</div>
                    <div className="text-[10px] text-white/35">Prop Tax/yr</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-[#2E86AB]">{fmt(report.depreciation.annualDeduction)}</div>
                    <div className="text-[10px] text-white/35">Depreciation</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-emerald-400">{fmt(report.capitalGains.netProceedsYear10)}</div>
                    <div className="text-[10px] text-white/35">Net Yr10 Sale</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">
                    {fmt(report.totalAnnualDeductions)} total deductions
                    {report.propertyTax.appealPotential && " · Appeal eligible"}
                  </span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Tax Analysis →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
