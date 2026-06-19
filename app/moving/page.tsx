"use client";

import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateMoveTimeline } from "@/lib/moving";

function fmt(n: number) {
  return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`;
}

const CATEGORY_ICONS: Record<string, string> = {
  "Utilities & Services": "⚡",
  "Government & Legal": "🏛️",
  "Financial": "💰",
  "Home Setup": "🏠",
  "School & Family": "🎒",
  "Health & Medical": "🏥",
  "Moving Day": "📦",
  "Neighbors & Community": "👋",
};

export default function MovingPage() {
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
            <Link href="/offer" className="hover:text-white/70 transition-colors">Offer AI</Link>
            <Link href="/due-diligence" className="hover:text-white/70 transition-colors">Due Diligence</Link>
            <Link href="/closing" className="hover:text-white/70 transition-colors">Closing OS</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-2">Pillar 7 · Move & Settle Platform</div>
          <h1 className="text-3xl font-bold mb-2">Move & Settle Platform</h1>
          <p className="text-white/50 max-w-xl">
            Post-close concierge with {Object.keys(CATEGORY_ICONS).length} categories and 40+ tasks — utilities, DMV, school enrollment, home setup, and state-specific guidance. Select a property to open your moving dashboard.
          </p>
        </div>

        {/* Category legend */}
        <div className="flex flex-wrap gap-2 mb-8">
          {Object.entries(CATEGORY_ICONS).map(([cat, icon]) => (
            <span key={cat} className="text-xs text-white/40 border border-white/8 bg-white/[0.02] px-3 py-1.5 rounded-full">
              {icon} {cat}
            </span>
          ))}
        </div>

        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {PROPERTIES.map(p => {
            const timeline = generateMoveTimeline(p);
            const criticalCount = timeline.tasks.filter(t => t.priority === "Critical").length;
            const totalCost = timeline.costSummary.reduce((s, c) => s + c.low, 0);

            return (
              <Link key={p.id} href={`/moving/${p.id}`}
                className="group bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 hover:border-[#2E86AB]/25 rounded-2xl p-5 transition-all block">
                {/* Image */}
                <div className="h-24 rounded-xl mb-4 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: p.imageColor }}>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="relative z-10 flex justify-between items-end w-full">
                    <div className="text-white font-bold text-lg">{fmt(p.price)}</div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full border text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10 font-medium">
                      {p.city}, {p.state}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-white font-medium text-sm group-hover:text-[#2E86AB] transition-colors">{p.address}</div>
                  <div className="text-white/40 text-xs">{p.city}, {p.state} · Move-in ready</div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-white">{timeline.totalTasks}</div>
                    <div className="text-[10px] text-white/35">Tasks</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-red-400">{criticalCount}</div>
                    <div className="text-[10px] text-white/35">Critical</div>
                  </div>
                  <div className="bg-white/[0.03] rounded-lg p-2 text-center">
                    <div className="text-sm font-bold text-white">{timeline.estimatedSetupHours}h</div>
                    <div className="text-[10px] text-white/35">Est. Time</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-white/40">Budget: ~${totalCost.toLocaleString()}+ setup costs</span>
                  <span className="text-[#2E86AB] text-xs font-medium group-hover:underline">Open Concierge →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
