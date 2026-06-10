"use client";

import { useState } from "react";
import Link from "next/link";
import { calcMortgage, type FinancialInputs, type CreditBand, type LoanType } from "@/lib/mortgage";
import PathToPurchase from "./components/PathToPurchase";

const STEPS = ["Income & Debts", "Credit Profile", "Savings & Target", "Loan Type"];

const CREDIT_BANDS: { id: CreditBand; label: string; score: string; desc: string }[] = [
  { id: "excellent", label: "Excellent", score: "760+", desc: "Best rates available — you're in prime territory" },
  { id: "good",      label: "Good",      score: "700–759", desc: "Strong profile, competitive rates" },
  { id: "fair",      label: "Fair",      score: "640–699", desc: "FHA is your strongest option" },
  { id: "poor",      label: "Building",  score: "580–639", desc: "Focus on improving score before applying" },
];

const LOAN_TYPES: { id: LoanType; label: string; icon: string; tag: string }[] = [
  { id: "conventional", label: "Conventional", icon: "🏦", tag: "Most common" },
  { id: "fha",          label: "FHA",          icon: "🏠", tag: "First-time buyers" },
  { id: "va",           label: "VA Loan",      icon: "🎖️", tag: "Veterans only" },
  { id: "usda",         label: "USDA",         icon: "🌾", tag: "Rural areas" },
  { id: "jumbo",        label: "Jumbo",        icon: "🏛️", tag: "Luxury" },
];

const DEFAULT_INPUTS: FinancialInputs = {
  annualIncome: 0,
  monthlyDebts: 0,
  creditBand: "good",
  currentSavings: 0,
  monthlySavings: 0,
  targetPrice: 450000,
  isVeteran: false,
  isRural: false,
  loanType: "conventional",
};

function SliderInput({
  label, value, onChange, min, max, step, fmt, hint
}: {
  label: string; value: number; onChange: (n: number) => void;
  min: number; max: number; step: number;
  fmt: (n: number) => string; hint?: string;
}) {
  return (
    <div>
      <div className="flex justify-between mb-2">
        <label className="text-sm text-white/70">{label}</label>
        <span className="text-sm font-semibold text-[#2E86AB]">{fmt(value)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(+e.target.value)}
        className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-[#2E86AB] cursor-pointer" />
      <div className="flex justify-between text-[10px] text-white/20 mt-1">
        <span>{fmt(min)}</span>
        {hint && <span className="text-white/30">{hint}</span>}
        <span>{fmt(max)}</span>
      </div>
    </div>
  );
}

function fmtDollar(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
}

export default function FinancialPage() {
  const [step, setStep] = useState(0);
  const [inputs, setInputs] = useState<FinancialInputs>(DEFAULT_INPUTS);
  const [showResults, setShowResults] = useState(false);

  const set = (patch: Partial<FinancialInputs>) => setInputs(p => ({ ...p, ...patch }));
  const result = calcMortgage(inputs);

  const canAdvance = [
    inputs.annualIncome > 0,
    true,
    inputs.currentSavings >= 0 && inputs.targetPrice > 0,
    true,
  ][step];

  if (showResults) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
        <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="text-lg font-bold">
              <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
              <span className="text-white/30">.com</span>
            </Link>
            <div className="flex items-center gap-3">
              <span className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1 rounded-full">
                Pillar 2 · Financial Readiness
              </span>
              <Link href="/discover" className="text-white/40 text-sm hover:text-white/70 transition-colors">
                Discovery →
              </Link>
            </div>
          </div>
        </nav>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <PathToPurchase result={result} inputs={inputs} onEdit={() => setShowResults(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <span className="bg-[#2E86AB]/10 border border-[#2E86AB]/30 text-[#2E86AB] text-xs px-3 py-1 rounded-full">
            Pillar 2 · Financial Readiness Hub
          </span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-[#2E86AB] text-xs uppercase tracking-widest mb-3">✦ AI Financial Assessment</div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Your Path to Purchase</h1>
          <p className="text-white/50">Answer 4 quick questions. Get your personalized readiness score, max home price, and step-by-step action plan.</p>
        </div>

        {/* Step progress */}
        <div className="flex items-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all ${
                i < step ? "bg-emerald-500 text-white" :
                i === step ? "bg-[#2E86AB] text-white" :
                "bg-white/5 text-white/30 border border-white/10"
              }`}>
                {i < step ? "✓" : i + 1}
              </div>
              <span className={`text-xs hidden sm:block whitespace-nowrap ${i === step ? "text-white/70" : "text-white/25"}`}>
                {s}
              </span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? "bg-emerald-500/40" : "bg-white/5"}`} />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-7 mb-6">

          {/* Step 0 — Income & Debts */}
          {step === 0 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold mb-1">Income & Monthly Debts</h2>
                <p className="text-white/40 text-sm">Used to calculate your debt-to-income ratio — the #1 factor lenders evaluate.</p>
              </div>
              <SliderInput label="Annual Household Income (before tax)" value={inputs.annualIncome}
                onChange={v => set({ annualIncome: v })} min={0} max={500000} step={5000}
                fmt={fmtDollar} hint="gross income" />
              <SliderInput label="Monthly Debt Payments" value={inputs.monthlyDebts}
                onChange={v => set({ monthlyDebts: v })} min={0} max={5000} step={50}
                fmt={n => `$${n.toLocaleString()}/mo`}
                hint="car + student loans + credit cards" />
              {inputs.annualIncome > 0 && (
                <div className="bg-[#2E86AB]/5 border border-[#2E86AB]/15 rounded-xl p-4 text-sm text-white/60">
                  Monthly income: <span className="text-white font-medium">${Math.round(inputs.annualIncome / 12).toLocaleString()}</span>
                  {inputs.monthlyDebts > 0 && (
                    <> · Existing DTI load: <span className={inputs.monthlyDebts / (inputs.annualIncome / 12) > 0.2 ? "text-amber-400 font-medium" : "text-emerald-400 font-medium"}>
                      {Math.round((inputs.monthlyDebts / (inputs.annualIncome / 12)) * 100)}%
                    </span></>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 1 — Credit */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-1">Credit Profile</h2>
                <p className="text-white/40 text-sm">This is a soft assessment — no credit pull. Your score determines your interest rate and loan options.</p>
              </div>
              <div className="space-y-3">
                {CREDIT_BANDS.map(b => (
                  <button key={b.id} onClick={() => set({ creditBand: b.id })}
                    className={`w-full flex items-center justify-between p-4 rounded-xl border text-left transition-all ${
                      inputs.creditBand === b.id
                        ? "bg-[#2E86AB]/10 border-[#2E86AB]/40"
                        : "bg-white/[0.02] border-white/5 hover:border-white/20"
                    }`}>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-white font-semibold">{b.label}</span>
                        <span className="text-[#2E86AB] text-xs font-mono">{b.score}</span>
                      </div>
                      <div className="text-white/40 text-xs">{b.desc}</div>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 transition-all ${
                      inputs.creditBand === b.id ? "border-[#2E86AB] bg-[#2E86AB]" : "border-white/20"
                    }`}>
                      {inputs.creditBand === b.id && <div className="w-full h-full flex items-center justify-center text-white text-[10px]">✓</div>}
                    </div>
                  </button>
                ))}
              </div>
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4 text-xs text-white/40">
                Your credit band determines your interest rate. Excellent vs. Fair credit can mean
                <span className="text-amber-400 font-medium"> $200–$400/mo difference</span> on the same loan.
              </div>
            </div>
          )}

          {/* Step 2 — Savings & Target */}
          {step === 2 && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold mb-1">Savings & Target Price</h2>
                <p className="text-white/40 text-sm">We'll calculate your savings gap and how long until you're ready to close.</p>
              </div>
              <SliderInput label="Target Home Price" value={inputs.targetPrice}
                onChange={v => set({ targetPrice: v })} min={150000} max={2000000} step={10000}
                fmt={fmtDollar} />
              <SliderInput label="Current Savings (available for home purchase)" value={inputs.currentSavings}
                onChange={v => set({ currentSavings: v })} min={0} max={500000} step={1000}
                fmt={fmtDollar} hint="checking + savings" />
              <SliderInput label="Monthly Savings Toward Home" value={inputs.monthlySavings}
                onChange={v => set({ monthlySavings: v })} min={0} max={10000} step={100}
                fmt={n => `$${n.toLocaleString()}/mo`} />

              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={inputs.isVeteran} onChange={e => set({ isVeteran: e.target.checked })}
                    className="w-4 h-4 accent-[#2E86AB]" />
                  <span className="text-sm text-white/70">I am a veteran or active military</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={inputs.isRural} onChange={e => set({ isRural: e.target.checked })}
                    className="w-4 h-4 accent-[#2E86AB]" />
                  <span className="text-sm text-white/70">Buying in a rural area</span>
                </label>
              </div>
            </div>
          )}

          {/* Step 3 — Loan Type */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold mb-1">Loan Type</h2>
                <p className="text-white/40 text-sm">Select the loan program you'd like to model. We've highlighted the best fit based on your profile.</p>
              </div>
              <div className="space-y-3">
                {LOAN_TYPES.map(lt => {
                  const opt = result.loanOptions.find(o => o.type === lt.id);
                  const eligible = opt?.eligible ?? false;
                  const recommended = lt.id === result.recommendedLoan;
                  return (
                    <button key={lt.id}
                      onClick={() => eligible && set({ loanType: lt.id })}
                      disabled={!eligible}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                        inputs.loanType === lt.id
                          ? "bg-[#2E86AB]/10 border-[#2E86AB]/40"
                          : eligible
                          ? "bg-white/[0.02] border-white/5 hover:border-white/20"
                          : "bg-white/[0.01] border-white/5 opacity-35 cursor-not-allowed"
                      }`}>
                      <span className="text-2xl">{lt.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-white font-semibold text-sm">{lt.label}</span>
                          {recommended && eligible && (
                            <span className="bg-[#2E86AB] text-white text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                              Recommended
                            </span>
                          )}
                          <span className="bg-white/5 border border-white/10 text-white/40 text-[10px] px-1.5 py-0.5 rounded-full">
                            {lt.tag}
                          </span>
                        </div>
                        <div className="text-white/35 text-xs mt-0.5">
                          {eligible ? opt?.highlight : opt?.reason}
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 shrink-0 transition-all ${
                        inputs.loanType === lt.id ? "border-[#2E86AB] bg-[#2E86AB]" : "border-white/20"
                      }`}>
                        {inputs.loanType === lt.id && <div className="w-full h-full flex items-center justify-center text-white text-[10px]">✓</div>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Nav buttons */}
        <div className="flex gap-3">
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)}
              className="px-6 py-3 rounded-xl border border-white/10 text-white/60 hover:border-white/30 hover:text-white transition-all">
              ← Back
            </button>
          )}
          {step < STEPS.length - 1 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canAdvance}
              className="flex-1 bg-[#2E86AB] hover:bg-[#247496] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all">
              Continue →
            </button>
          ) : (
            <button onClick={() => setShowResults(true)}
              className="flex-1 bg-[#2E86AB] hover:bg-[#247496] text-white font-semibold py-3 rounded-xl transition-all hover:shadow-[0_0_30px_rgba(46,134,171,0.4)]">
              ✦ Generate My Path to Purchase
            </button>
          )}
        </div>

        {step === 0 && inputs.annualIncome === 0 && (
          <p className="text-center text-white/25 text-xs mt-4">Enter your income to continue</p>
        )}
      </div>
    </div>
  );
}
