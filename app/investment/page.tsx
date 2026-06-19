"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { calcDeal } from "@/lib/investment";

function fmt(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

const GRADE_STYLE: Record<string, string> = {
  A: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "B+": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  B: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "C+": "text-orange-400 border-orange-500/30 bg-orange-500/10",
  C: "text-red-400 border-red-500/30 bg-red-500/10",
};

export default function InvestmentPage() {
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
            <Link href="/neighborhood" className="hover:text-white/70 transition-colors">Neighborhoods</Link>
            <Link href="/homeownership" className="hover:text-white/70 transition-colors">Home OS</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 9 · Investment Intelligence</div>
          <h1 className="text-3xl font-bold mb-2">Investment Intelligence</h1>
          <p className="text-white/50 max-w-xl">
            Full deal analysis with cap rate, DSCR modeling, cash-on-cash, sensitivity tables, portfolio tracker, and an emerging market scanner. Select a property to run the numbers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const deal = calcDeal(p);
            const grade = gradeInvestment(deal);

            return (
              <Link key={p.id} href={`/investment/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">
                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-white font-bold text-lg">{fmt(p.price)}</div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${GRADE_STYLE[grade]}`}>
                      Grade {grade}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.type}</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${deal.capRate >= 6 ? "text-emerald-400" : deal.capRate >= 5 ? "text-amber-400" : "text-red-400"}`}>{deal.capRate}%</div>
                    <div className="text-[10px] text-white/35">Cap Rate</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${deal.monthlyCashFlow > 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {deal.monthlyCashFlow > 0 ? "+" : ""}${deal.monthlyCashFlow}/mo
                    </div>
                    <div className="text-[10px] text-white/35">Cash Flow</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className={`text-sm font-bold ${deal.dscr >= 1.25 ? "text-emerald-400" : deal.dscr >= 1.0 ? "text-amber-400" : "text-red-400"}`}>{deal.dscr}</div>
                    <div className="text-[10px] text-white/35">DSCR</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">{deal.cashOnCash}% CoC · GRM {deal.grossRentMultiplier}x</span>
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

// exported for page.tsx use
function gradeInvestment(deal: ReturnType<typeof calcDeal>): string {
  let score = 0;
  if (deal.capRate >= 7) score += 25; else if (deal.capRate >= 5.5) score += 15; else if (deal.capRate >= 4.5) score += 8;
  if (deal.cashOnCash >= 8) score += 25; else if (deal.cashOnCash >= 5) score += 15; else if (deal.cashOnCash >= 0) score += 5;
  if (deal.dscr >= 1.35) score += 20; else if (deal.dscr >= 1.2) score += 13; else if (deal.dscr >= 1.0) score += 5;
  if (deal.breakEvenOccupancy <= 70) score += 15; else if (deal.breakEvenOccupancy <= 80) score += 8;
  if (deal.grossRentMultiplier <= 12) score += 15; else if (deal.grossRentMultiplier <= 15) score += 8;
  if (score >= 80) return "A";
  if (score >= 65) return "B+";
  if (score >= 50) return "B";
  if (score >= 35) return "C+";
  return "C";
}
