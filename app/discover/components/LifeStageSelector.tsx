"use client";

import type { LifeStage } from "@/lib/properties";

const STAGES: { id: LifeStage; label: string; icon: string; desc: string }[] = [
  { id: "first-time", label: "First-Time Buyer", icon: "🔑", desc: "Help me find my first home" },
  { id: "upsizer",    label: "Move-Up Buyer",    icon: "📈", desc: "Ready for more space" },
  { id: "investor",   label: "Investor",          icon: "💼", desc: "Building a portfolio" },
  { id: "retiree",    label: "Retirement",        icon: "🌅", desc: "Downsizing or relocating" },
];

interface Props {
  selected: LifeStage;
  onChange: (stage: LifeStage) => void;
}

export default function LifeStageSelector({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {STAGES.map(s => (
        <button
          key={s.id}
          onClick={() => onChange(selected === s.id ? "" : s.id)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
            selected === s.id
              ? "bg-[#2E86AB] border-[#2E86AB] text-white shadow-[0_0_20px_rgba(46,134,171,0.35)]"
              : "bg-white/5 border-white/10 text-white/70 hover:border-white/30 hover:text-white"
          }`}
        >
          <span>{s.icon}</span>
          <span>{s.label}</span>
        </button>
      ))}
    </div>
  );
}
