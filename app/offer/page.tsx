"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";

const TEMPO_STYLE: Record<string, string> = {
  Hot: "text-red-400 border-red-500/30 bg-red-500/10",
  Balanced: "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  Cool: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
};

// Quick market tempo estimate for listing
function tempo(daysOnMarket: number, listToSale?: number) {
  if (daysOnMarket <= 8) return "Hot";
  if (daysOnMarket >= 20) return "Cool";
  return "Balanced";
}

function fmt(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

export default function OfferPage() {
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
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 4 · Offer & Negotiation AI</div>
          <h1 className="text-3xl font-bold mb-2">Offer Strategy Builder</h1>
          <p className="text-white/50 max-w-xl">Select a property to get a full AI offer analysis — comp-adjusted value, seller motivation score, three-tier offer strategy, escalation clause, and contingency recommendations.</p>
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const t = tempo(p.daysOnMarket);
            return (
              <Link key={p.id} href={`/offer/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">
                {/* Image placeholder */}
                <div className="h-28 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-white font-bold text-lg">{fmt(p.price)}</div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${TEMPO_STYLE[t]}`}>{t} Market</span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · {p.beds}bd {p.baths}ba · {p.sqft.toLocaleString()} sqft</div>
                </div>

                <div className="flex gap-2 text-xs text-white/50 mb-4">
                  <span>{p.daysOnMarket}d on market</span>
                  <span className="text-white/20">·</span>
                  <span>{p.type}</span>
                  <span className="text-white/20">·</span>
                  <span>{p.yearBuilt}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {p.tags.slice(0, 2).map(t => (
                      <span key={t} className="bg-white/5 border border-white/10 text-white/40 text-[10px] px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Analyze Offer →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
