"use client";

import { DEFAULT_FILTERS, type Filters } from "@/lib/properties";

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
}

const PRICE_MARKS = [200000, 350000, 500000, 750000, 1000000, 1500000, 2000000];

function fmtPrice(n: number) {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  return `$${(n / 1000).toFixed(0)}K`;
}

export default function FilterPanel({ filters, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <aside className="w-full space-y-6">
      {/* Price range */}
      <div>
        <div className="flex justify-between text-xs text-white/50 mb-2">
          <span>Price Range</span>
          <span>{fmtPrice(filters.priceMin)} – {fmtPrice(filters.priceMax)}</span>
        </div>
        <div className="flex gap-2">
          <select
            value={filters.priceMin}
            onChange={e => set({ priceMin: +e.target.value })}
            className="flex-1 bg-white/5 border border-white/10 text-white/80 text-xs rounded-lg px-2 py-2 outline-none"
          >
            <option value={0} className="bg-[#0a0f1e]">No min</option>
            {PRICE_MARKS.slice(0, -1).map(p => (
              <option key={p} value={p} className="bg-[#0a0f1e]">{fmtPrice(p)}</option>
            ))}
          </select>
          <select
            value={filters.priceMax}
            onChange={e => set({ priceMax: +e.target.value })}
            className="flex-1 bg-white/5 border border-white/10 text-white/80 text-xs rounded-lg px-2 py-2 outline-none"
          >
            {PRICE_MARKS.slice(1).map(p => (
              <option key={p} value={p} className="bg-[#0a0f1e]">{fmtPrice(p)}</option>
            ))}
            <option value={2000000} className="bg-[#0a0f1e]">$2M+</option>
          </select>
        </div>
      </div>

      {/* Beds */}
      <div>
        <div className="text-xs text-white/50 mb-2">Min Bedrooms</div>
        <div className="flex gap-2">
          {[0, 1, 2, 3, 4].map(n => (
            <button
              key={n}
              onClick={() => set({ bedsMin: n })}
              className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                filters.bedsMin === n
                  ? "bg-[#2E86AB] border-[#2E86AB] text-white"
                  : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
              }`}
            >
              {n === 0 ? "Any" : `${n}+`}
            </button>
          ))}
        </div>
      </div>

      {/* Property type */}
      <div>
        <div className="text-xs text-white/50 mb-2">Property Type</div>
        <select
          value={filters.type}
          onChange={e => set({ type: e.target.value })}
          className="w-full bg-white/5 border border-white/10 text-white/80 text-xs rounded-lg px-3 py-2.5 outline-none"
        >
          <option value="all" className="bg-[#0a0f1e]">All Types</option>
          <option value="Single Family" className="bg-[#0a0f1e]">Single Family</option>
          <option value="Condo" className="bg-[#0a0f1e]">Condo</option>
          <option value="Townhouse" className="bg-[#0a0f1e]">Townhouse</option>
          <option value="Multi-Family" className="bg-[#0a0f1e]">Multi-Family</option>
        </select>
      </div>

      {/* Flood risk */}
      <div>
        <div className="text-xs text-white/50 mb-2">Flood Risk</div>
        <div className="flex gap-2">
          {["all", "Low", "Moderate"].map(r => (
            <button
              key={r}
              onClick={() => set({ floodRisk: r })}
              className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                filters.floodRisk === r
                  ? "bg-[#2E86AB] border-[#2E86AB] text-white"
                  : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
              }`}
            >
              {r === "all" ? "Any" : r}
            </button>
          ))}
        </div>
      </div>

      {/* HOA */}
      <div>
        <div className="text-xs text-white/50 mb-2">HOA</div>
        <div className="flex gap-2">
          {[
            { label: "Any", key: "any" },
            { label: "No HOA", key: "no" },
            { label: "Has HOA", key: "yes" },
          ].map(opt => {
            const active =
              opt.key === "no" ? filters.noHoaOnly :
              opt.key === "yes" ? filters.hoaOnly : (!filters.noHoaOnly && !filters.hoaOnly);
            return (
              <button
                key={opt.key}
                onClick={() => set({
                  noHoaOnly: opt.key === "no",
                  hoaOnly: opt.key === "yes",
                })}
                className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all ${
                  active
                    ? "bg-[#2E86AB] border-[#2E86AB] text-white"
                    : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset */}
      <button
        onClick={() => onChange(DEFAULT_FILTERS)}
        className="w-full text-xs text-white/30 hover:text-white/60 transition-colors py-2"
      >
        Reset filters
      </button>
    </aside>
  );
}
