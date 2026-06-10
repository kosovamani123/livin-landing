"use client";

import { useState } from "react";
import type { Property, LifeStage } from "@/lib/properties";

interface Props {
  property: Property;
  matchScore: number;
  lifeStage: LifeStage;
}

function fmt(n: number) {
  return n >= 1000000
    ? `$${(n / 1000000).toFixed(2)}M`
    : `$${(n / 1000).toFixed(0)}K`;
}

const FLOOD_COLOR: Record<string, string> = {
  Low: "text-emerald-400",
  Moderate: "text-amber-400",
  High: "text-red-400",
};

export default function PropertyCard({ property: p, matchScore, lifeStage }: Props) {
  const [expanded, setExpanded] = useState(false);
  const reasons = lifeStage ? p.matchReasons[lifeStage] : p.matchReasons[""];

  return (
    <div className={`group bg-white/[0.03] border rounded-2xl overflow-hidden transition-all hover:border-[#2E86AB]/30 ${
      matchScore >= 80 ? "border-[#2E86AB]/20" : "border-white/5"
    }`}>
      {/* Image placeholder */}
      <div className="relative h-44 flex items-end p-4" style={{ backgroundColor: p.imageColor }}>
        {/* Grid texture */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px]" />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        <div className="relative z-10 flex items-end justify-between w-full">
          <div>
            <div className="text-white/60 text-xs mb-1">{p.type}</div>
            <div className="text-white font-bold text-xl">{fmt(p.price)}</div>
          </div>
          {lifeStage && (
            <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
              matchScore >= 85 ? "bg-[#2E86AB] text-white" :
              matchScore >= 70 ? "bg-[#2E86AB]/30 text-[#2E86AB]" :
              "bg-white/10 text-white/60"
            }`}>
              {matchScore}% match
            </div>
          )}
        </div>

        {p.daysOnMarket <= 7 && (
          <div className="absolute top-3 left-3 bg-emerald-500/90 text-white text-xs px-2 py-0.5 rounded-full font-medium">
            New
          </div>
        )}
        {p.tags.includes("Opportunity Zone") && (
          <div className="absolute top-3 right-3 bg-amber-500/90 text-white text-xs px-2 py-0.5 rounded-full font-medium">
            OZ
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="mb-1">
          <div className="text-white font-medium text-sm">{p.address}</div>
          <div className="text-white/45 text-xs">{p.city}, {p.state} {p.zip}</div>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 text-xs text-white/60 mt-3 mb-4">
          <span>{p.beds} bd</span>
          <span className="text-white/20">·</span>
          <span>{p.baths} ba</span>
          <span className="text-white/20">·</span>
          <span>{p.sqft.toLocaleString()} sqft</span>
          <span className="text-white/20">·</span>
          <span>${p.pricePerSqft}/sqft</span>
        </div>

        {/* Neighborhood scores */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <ScorePill label="Schools" value={`${p.neighborhood.schoolRating}/10`} good={p.neighborhood.schoolRating >= 7} />
          <ScorePill label="Safety" value={`${p.neighborhood.crimeScore}/10`} good={p.neighborhood.crimeScore >= 7} />
          <ScorePill label="Walk" value={p.neighborhood.walkScore} good={p.neighborhood.walkScore >= 70} />
        </div>

        {/* Flood + HOA row */}
        <div className="flex gap-4 text-xs mb-4">
          <span>
            <span className="text-white/40">Flood: </span>
            <span className={FLOOD_COLOR[p.neighborhood.floodRisk]}>{p.neighborhood.floodRisk}</span>
          </span>
          <span>
            <span className="text-white/40">HOA: </span>
            <span className="text-white/70">{p.neighborhood.hoaFee ? `$${p.neighborhood.hoaFee}/mo` : "None"}</span>
          </span>
          {p.capRate && (
            <span>
              <span className="text-white/40">Cap: </span>
              <span className="text-emerald-400">{p.capRate}%</span>
            </span>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {p.tags.map(t => (
            <span key={t} className="bg-white/5 border border-white/10 text-white/50 text-xs px-2 py-0.5 rounded-full">
              {t}
            </span>
          ))}
        </div>

        {/* AI Match reasons */}
        {lifeStage && (
          <div className="border-t border-white/5 pt-4">
            <button
              onClick={() => setExpanded(v => !v)}
              className="flex items-center gap-1.5 text-xs text-[#2E86AB] hover:text-[#4aa8cc] transition-colors w-full"
            >
              <span>✦</span>
              <span>Why we matched this</span>
              <span className="ml-auto">{expanded ? "↑" : "↓"}</span>
            </button>
            {expanded && (
              <ul className="mt-3 space-y-1.5">
                {reasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-white/55">
                    <span className="text-[#2E86AB] mt-0.5 shrink-0">→</span>
                    {r}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <button className="mt-4 w-full border border-[#2E86AB]/30 hover:bg-[#2E86AB]/10 text-[#2E86AB] text-sm font-medium py-2.5 rounded-xl transition-all">
          View Property Details
        </button>
      </div>
    </div>
  );
}

function ScorePill({ label, value, good }: { label: string; value: string | number; good: boolean }) {
  return (
    <div className="bg-white/[0.03] border border-white/5 rounded-lg px-2 py-1.5 text-center">
      <div className={`text-xs font-semibold ${good ? "text-emerald-400" : "text-amber-400"}`}>{value}</div>
      <div className="text-white/35 text-[10px]">{label}</div>
    </div>
  );
}
