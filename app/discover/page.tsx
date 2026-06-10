"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { PROPERTIES, DEFAULT_FILTERS, applyFilters, scoreMatch, type LifeStage, type Filters } from "@/lib/properties";
import LifeStageSelector from "./components/LifeStageSelector";
import FilterPanel from "./components/FilterPanel";
import PropertyCard from "./components/PropertyCard";

const SORT_OPTIONS = [
  { id: "match", label: "Best Match" },
  { id: "price-asc", label: "Price: Low–High" },
  { id: "price-desc", label: "Price: High–Low" },
  { id: "newest", label: "Newest" },
  { id: "caprate", label: "Cap Rate" },
];

export default function DiscoverPage() {
  const [lifeStage, setLifeStage] = useState<LifeStage>("");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState("match");
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    const filtered = applyFilters(PROPERTIES, filters, search);
    const scored = filtered.map(p => ({ p, score: scoreMatch(p, lifeStage, filters) }));
    return scored.sort((a, b) => {
      if (sort === "match") return b.score - a.score;
      if (sort === "price-asc") return a.p.price - b.p.price;
      if (sort === "price-desc") return b.p.price - a.p.price;
      if (sort === "newest") return a.p.daysOnMarket - b.p.daysOnMarket;
      if (sort === "caprate") return (b.p.capRate ?? 0) - (a.p.capRate ?? 0);
      return 0;
    });
  }, [lifeStage, search, filters, sort]);

  const avgScore = results.length
    ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
    : 0;

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">

      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>

          {/* Search bar */}
          <div className="flex-1 max-w-lg relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">🔍</span>
            <input
              type="text"
              placeholder="City, neighborhood, or ZIP..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/50 text-white placeholder-white/30 rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowFilters(v => !v)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm transition-all ${
                showFilters ? "bg-[#2E86AB]/20 border-[#2E86AB]/40 text-[#2E86AB]" : "border-white/10 text-white/60 hover:border-white/30"
              }`}
            >
              ⚙ Filters
            </button>
            <Link href="/financial"
              className="text-[#2E86AB] hover:text-[#4aa8cc] text-sm transition-colors hidden md:block">
              Readiness Hub →
            </Link>
            <Link href="/"
              className="text-white/40 hover:text-white/70 text-sm transition-colors hidden md:block">
              ← Home
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Life stage + AI bar */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 mb-6">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-3">
                ✦ AI Life-Stage Matching
              </div>
              <LifeStageSelector selected={lifeStage} onChange={setLifeStage} />
            </div>
            {lifeStage && (
              <div className="shrink-0 bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl px-5 py-3 text-center">
                <div className="text-2xl font-bold text-[#2E86AB]">{avgScore}%</div>
                <div className="text-white/40 text-xs">avg match score</div>
                <div className="text-white/30 text-[10px] mt-0.5">{results.length} properties</div>
              </div>
            )}
          </div>
          {!lifeStage && (
            <p className="text-white/30 text-xs mt-3">
              Select your life stage to get AI-powered match scores and personalized reasons for each property.
            </p>
          )}
        </div>

        <div className="flex gap-6">
          {/* Sidebar filters */}
          {showFilters && (
            <div className="w-56 shrink-0">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 sticky top-20">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Filters</div>
                <FilterPanel filters={filters} onChange={setFilters} />
              </div>
            </div>
          )}

          {/* Main grid */}
          <div className="flex-1 min-w-0">
            {/* Sort + count bar */}
            <div className="flex items-center justify-between mb-5 gap-4">
              <div className="text-white/50 text-sm">
                <span className="text-white font-medium">{results.length}</span> properties
                {search && <span> in <span className="text-[#2E86AB]">{search}</span></span>}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-white/30 text-xs hidden sm:block">Sort:</span>
                <div className="flex gap-1 flex-wrap justify-end">
                  {SORT_OPTIONS.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setSort(opt.id)}
                      disabled={opt.id === "caprate" && !lifeStage}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        sort === opt.id
                          ? "bg-[#2E86AB] border-[#2E86AB] text-white"
                          : "bg-white/5 border-white/10 text-white/50 hover:border-white/30 disabled:opacity-30"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="text-center py-24 text-white/30">
                <div className="text-4xl mb-4">🔍</div>
                <p className="text-lg font-medium text-white/50 mb-2">No properties match your filters</p>
                <p className="text-sm">Try adjusting your price range or removing some filters</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {results.map(({ p, score }) => (
                  <PropertyCard key={p.id} property={p} matchScore={score} lifeStage={lifeStage} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Intelligence footer strip */}
      <div className="mt-12 border-t border-white/5 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-6 justify-center text-xs text-white/30">
            {[
              "🏫 School ratings via GreatSchools API",
              "🌊 Flood risk via FEMA + First Street Foundation",
              "🚶 Walk scores via Walk Score API",
              "📊 Cap rates via local MLS comp analysis",
              "🏘️ HOA data from 350,000+ community database",
              "🌡️ Climate risk via LivIn Climate Engine™",
            ].map(item => <span key={item}>{item}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
