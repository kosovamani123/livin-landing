"use client";

import type { MortgageResult, FinancialInputs, LoanType } from "@/lib/mortgage";

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(0)}K`;
  return `$${n}`;
}

const DTI_COLOR: Record<string, string> = {
  excellent: "text-emerald-400",
  good: "text-emerald-400",
  caution: "text-amber-400",
  high: "text-red-400",
};

const DTI_LABEL: Record<string, string> = {
  excellent: "Excellent",
  good: "Good",
  caution: "Caution",
  high: "High",
};

const READINESS_COLOR: Record<string, string> = {
  "Ready Now": "text-emerald-400",
  "Almost Ready": "text-[#2E86AB]",
  "Building Toward": "text-amber-400",
  "Early Stage": "text-orange-400",
};

const LOAN_LABEL: Record<LoanType, string> = {
  conventional: "Conventional 30-yr Fixed",
  fha: "FHA 30-yr Fixed",
  va: "VA 30-yr Fixed",
  usda: "USDA 30-yr Fixed",
  jumbo: "Jumbo 30-yr Fixed",
};

interface Props {
  result: MortgageResult;
  inputs: FinancialInputs;
  onEdit: () => void;
}

export default function PathToPurchase({ result: r, inputs, onEdit }: Props) {
  const paymentItems = [
    { label: "Principal & Interest", value: r.principal + r.interest, color: "#2E86AB" },
    { label: "Property Taxes (est.)", value: r.taxes, color: "#4aa8cc" },
    { label: "Homeowners Insurance", value: r.insurance, color: "#6dc0de" },
    ...(r.pmi > 0 ? [{ label: "PMI", value: r.pmi, color: "#f59e0b" }] : []),
  ];

  const totalBar = paymentItems.reduce((s, i) => s + i.value, 0);

  return (
    <div className="space-y-6">

      {/* Header — readiness */}
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="text-xs text-white/40 uppercase tracking-widest mb-2">Path to Purchase</div>
            <h2 className="text-3xl font-bold mb-1">
              <span className={READINESS_COLOR[r.readinessStatus]}>{r.readinessStatus}</span>
            </h2>
            <p className="text-white/50 text-sm">
              {r.monthsToReady === 0
                ? "You have enough saved to close. Time to get pre-approved."
                : r.monthsToReady < 999
                ? `${r.monthsToReady} months to savings goal at your current rate`
                : "Increase monthly savings to build a timeline"}
            </p>
          </div>
          <div className="text-right">
            <div className="text-5xl font-bold text-white">{r.readinessScore}</div>
            <div className="text-white/40 text-xs">Readiness Score / 100</div>
          </div>
        </div>

        {/* Readiness bar */}
        <div className="mt-5 bg-white/5 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${r.readinessScore}%`,
              background: r.readinessScore >= 80 ? "#10b981" : r.readinessScore >= 60 ? "#2E86AB" : r.readinessScore >= 35 ? "#f59e0b" : "#f97316",
            }}
          />
        </div>

        <button onClick={onEdit} className="mt-4 text-xs text-[#2E86AB] hover:text-[#4aa8cc] transition-colors">
          ← Edit inputs
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">

        {/* Affordability */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 space-y-4">
          <div className="text-xs text-white/40 uppercase tracking-widest">Affordability</div>

          <div>
            <div className="text-white/50 text-xs mb-1">Max Home Price (43% DTI guideline)</div>
            <div className="text-3xl font-bold text-white">{fmt(r.maxHomePrice)}</div>
            <div className="text-white/30 text-xs mt-0.5">Based on your income & existing debts</div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Metric label="Front-End DTI" value={`${r.frontEndDTI}%`}
              sub="Housing cost / income"
              good={r.frontEndDTI <= 28} />
            <Metric label="Back-End DTI" value={`${r.backEndDTI}%`}
              sub="All debts / income"
              good={r.backEndDTI <= 43} />
          </div>

          <div className={`text-xs font-medium ${DTI_COLOR[r.dtiStatus]}`}>
            DTI Status: {DTI_LABEL[r.dtiStatus]}
            {r.dtiStatus === "caution" && " — lenders prefer below 43%"}
            {r.dtiStatus === "high" && " — pay down debts before applying"}
          </div>
        </div>

        {/* Monthly payment */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Monthly Payment Estimate</div>

          <div className="text-4xl font-bold text-white mb-1">
            ${r.monthlyPayment.toLocaleString()}
            <span className="text-white/30 text-base font-normal">/mo</span>
          </div>
          <div className="text-white/30 text-xs mb-5">
            {LOAN_LABEL[inputs.loanType]} · {r.interestRate.toFixed(2)}% rate
          </div>

          {/* Stacked bar */}
          <div className="h-3 rounded-full overflow-hidden flex mb-3">
            {paymentItems.map(item => (
              <div
                key={item.label}
                style={{ width: `${(item.value / totalBar) * 100}%`, background: item.color }}
              />
            ))}
          </div>

          <div className="space-y-2">
            {paymentItems.map(item => (
              <div key={item.label} className="flex justify-between text-xs">
                <span className="flex items-center gap-2 text-white/50">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                  {item.label}
                </span>
                <span className="text-white/70">${item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>

          {r.pmi > 0 && (
            <div className="mt-4 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2 text-xs text-amber-300/80">
              PMI removes at {fmt(r.pmiRemovalEquity)} equity (~{r.pmiRemovalMonths} months of payments)
            </div>
          )}
        </div>

        {/* Cash to close */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Cash to Close</div>

          <div className="space-y-3 mb-5">
            {[
              { label: "Down Payment", value: r.downPaymentNeeded, pct: `${(r.downPaymentNeeded / inputs.targetPrice * 100).toFixed(1)}%` },
              { label: "Closing Costs (est. 2.5%)", value: r.closingCosts },
              { label: "Cash Reserves (3 months)", value: r.reserves },
            ].map(row => (
              <div key={row.label} className="flex justify-between text-sm">
                <span className="text-white/50">{row.label}</span>
                <span className="text-white font-medium">
                  {fmt(row.value)}
                  {row.pct && <span className="text-white/30 text-xs ml-1">({row.pct})</span>}
                </span>
              </div>
            ))}
            <div className="border-t border-white/10 pt-3 flex justify-between text-sm font-semibold">
              <span className="text-white/70">Total Cash Needed</span>
              <span className="text-white">{fmt(r.totalCashNeeded)}</span>
            </div>
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-white/70">Your Current Savings</span>
              <span className="text-emerald-400">{fmt(inputs.currentSavings)}</span>
            </div>
          </div>

          <div className={`rounded-xl p-4 text-center ${r.savingsGap <= 0
            ? "bg-emerald-500/10 border border-emerald-500/20"
            : "bg-amber-500/10 border border-amber-500/20"}`}>
            {r.savingsGap <= 0 ? (
              <>
                <div className="text-emerald-400 font-bold text-lg">✓ Savings Ready</div>
                <div className="text-emerald-300/60 text-xs mt-1">
                  {fmt(Math.abs(r.savingsGap))} surplus after closing
                </div>
              </>
            ) : (
              <>
                <div className="text-amber-400 font-bold text-lg">{fmt(r.savingsGap)} gap</div>
                <div className="text-amber-300/60 text-xs mt-1">
                  {r.monthsToReady < 999
                    ? `${r.monthsToReady} months at $${inputs.monthlySavings.toLocaleString()}/mo`
                    : "Set a monthly savings target to build your timeline"}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Loan options */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
          <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Loan Eligibility</div>
          <div className="space-y-2.5">
            {r.loanOptions.map(opt => (
              <div key={opt.type}
                className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                  opt.type === inputs.loanType
                    ? "bg-[#2E86AB]/10 border-[#2E86AB]/30"
                    : opt.eligible
                    ? "bg-white/[0.02] border-white/5"
                    : "bg-white/[0.01] border-white/5 opacity-40"
                }`}>
                <span className={`mt-0.5 text-sm shrink-0 ${opt.eligible ? "text-emerald-400" : "text-white/20"}`}>
                  {opt.eligible ? "✓" : "✕"}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-sm font-medium ${opt.type === inputs.loanType ? "text-[#2E86AB]" : "text-white/80"}`}>
                      {opt.label}
                    </span>
                    {opt.type === r.recommendedLoan && opt.eligible && (
                      <span className="bg-[#2E86AB] text-white text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                        Recommended
                      </span>
                    )}
                    <span className="text-white/30 text-xs">
                      {(opt.minDown * 100).toFixed(0)}% down · {opt.minCredit}+ FICO
                    </span>
                  </div>
                  <div className="text-white/35 text-xs mt-0.5">
                    {opt.eligible ? opt.highlight : opt.reason}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top actions */}
      <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
        <div className="text-xs text-white/40 uppercase tracking-widest mb-4">✦ Your Action Plan</div>
        <div className="space-y-3">
          {r.topActions.map((action, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#2E86AB]/20 border border-[#2E86AB]/30 text-[#2E86AB] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </div>
              <p className="text-white/70 text-sm leading-relaxed">{action}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pre-approval CTA */}
      <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-white font-semibold mb-1">Ready to get pre-approved?</div>
          <div className="text-white/50 text-sm">Compare offers from 20+ lenders — no hard credit pull until you choose.</div>
        </div>
        <button className="shrink-0 bg-[#2E86AB] hover:bg-[#247496] text-white font-semibold px-6 py-3 rounded-xl transition-all whitespace-nowrap">
          Compare Lenders →
        </button>
      </div>

    </div>
  );
}

function Metric({ label, value, sub, good }: { label: string; value: string; sub: string; good: boolean }) {
  return (
    <div className="bg-white/[0.02] rounded-xl p-3 border border-white/5">
      <div className={`text-xl font-bold ${good ? "text-emerald-400" : "text-amber-400"}`}>{value}</div>
      <div className="text-white/60 text-xs font-medium">{label}</div>
      <div className="text-white/30 text-[10px]">{sub}</div>
    </div>
  );
}
