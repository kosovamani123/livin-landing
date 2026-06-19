"use client";

import { use, useState } from "react";
import Link from "next/link";
import { PROPERTIES } from "@/lib/properties";
import { generateInvestmentReport, calcDeal, buildSensitivity } from "@/lib/investment";

function fmt(n: number) { return `$${Math.round(Math.abs(n)).toLocaleString()}`; }
function fmtK(n: number) { return n >= 1_000_000 ? `$${(n / 1_000_000).toFixed(2)}M` : `$${(n / 1000).toFixed(0)}K`; }

const GRADE_STYLE: Record<string, string> = {
  A: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  "B+": "text-[#2E86AB] border-[#2E86AB]/30 bg-[#2E86AB]/10",
  B: "text-amber-400 border-amber-500/30 bg-amber-500/10",
  "C+": "text-orange-400 border-orange-500/30 bg-orange-500/10",
  C: "text-red-400 border-red-500/30 bg-red-500/10",
};

const DSCR_STATUS_STYLE: Record<string, string> = {
  Excellent: "text-emerald-400",
  Good: "text-[#2E86AB]",
  Marginal: "text-amber-400",
  "Below Threshold": "text-red-400",
};

export default function InvestmentDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const property = PROPERTIES.find(p => p.id === id);

  const [activeTab, setActiveTab] = useState<"deal" | "dscr" | "portfolio" | "markets">("deal");
  const [downPct, setDownPct] = useState(25);
  const [rate, setRate] = useState(7.0);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">📈</div>
          <h1 className="text-2xl font-bold mb-2">Property not found</h1>
          <Link href="/investment" className="text-[#2E86AB] hover:underline">← Back</Link>
        </div>
      </div>
    );
  }

  const report = generateInvestmentReport(property);
  const deal = calcDeal(property, downPct / 100, rate);
  const sensitivity = buildSensitivity(property, downPct / 100, rate);

  const tabs = [
    { id: "deal", label: "Deal Analysis" },
    { id: "dscr", label: "DSCR & Financing" },
    { id: "portfolio", label: "Portfolio View" },
    { id: "markets", label: "Emerging Markets" },
  ] as const;

  const portfolioTotals = {
    value: report.portfolio.reduce((s, p) => s + p.currentValue, 0),
    equity: report.portfolio.reduce((s, p) => s + p.equity, 0),
    cashFlow: report.portfolio.reduce((s, p) => s + p.cashFlow, 0),
    noi: report.portfolio.reduce((s, p) => s + p.noi, 0),
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white font-sans">
      <nav className="sticky top-0 z-50 bg-[#0a0f1e]/95 backdrop-blur border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link href="/" className="text-lg font-bold shrink-0">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <Link href="/investment" className="text-white/40 text-sm hover:text-white/70 transition-colors">← All Properties</Link>
          <div className="ml-auto">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${GRADE_STYLE[report.investmentGrade]}`}>
              Investment Grade {report.investmentGrade}
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 py-6 space-y-5">

        {/* Header */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col md:flex-row gap-5">
            <div className="h-32 w-full md:w-48 rounded-xl shrink-0 flex items-end p-3 relative overflow-hidden" style={{ backgroundColor: property.imageColor }}>
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="relative z-10 text-white font-bold text-xl">{fmtK(property.price)}</div>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-0.5">{property.address}</h1>
              <p className="text-white/50 text-sm mb-4">{property.city}, {property.state} · {property.beds}bd/{property.baths}ba · {property.sqft.toLocaleString()} sqft</p>

              {/* Live sliders */}
              <div className="grid grid-cols-2 gap-4 mb-2">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-white/50">Down Payment</span>
                    <span className="text-white font-medium">{downPct}% · {fmtK(property.price * downPct / 100)}</span>
                  </div>
                  <input type="range" min={15} max={50} step={5} value={downPct}
                    onChange={e => setDownPct(+e.target.value)}
                    className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-[#2E86AB] cursor-pointer" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-white/50">Interest Rate</span>
                    <span className="text-white font-medium">{rate.toFixed(2)}%</span>
                  </div>
                  <input type="range" min={5.5} max={10} step={0.125} value={rate}
                    onChange={e => setRate(+e.target.value)}
                    className="w-full h-1.5 rounded-full appearance-none bg-white/10 accent-[#2E86AB] cursor-pointer" />
                </div>
              </div>
            </div>

            {/* KPI grid */}
            <div className="grid grid-cols-2 gap-3 shrink-0 md:w-52">
              {[
                { label: "Cap Rate", value: `${deal.capRate}%`, color: deal.capRate >= 6 ? "text-emerald-400" : deal.capRate >= 5 ? "text-amber-400" : "text-red-400" },
                { label: "Cash Flow", value: `${deal.monthlyCashFlow > 0 ? "+" : ""}$${deal.monthlyCashFlow}/mo`, color: deal.monthlyCashFlow > 0 ? "text-emerald-400" : "text-red-400" },
                { label: "Cash-on-Cash", value: `${deal.cashOnCash}%`, color: deal.cashOnCash >= 6 ? "text-emerald-400" : deal.cashOnCash >= 0 ? "text-amber-400" : "text-red-400" },
                { label: "DSCR", value: `${deal.dscr}`, color: deal.dscr >= 1.25 ? "text-emerald-400" : deal.dscr >= 1.0 ? "text-amber-400" : "text-red-400" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/5">
                  <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-white/35 text-[10px] mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary + red flags */}
          {report.investmentSummary.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {report.investmentSummary.map((s, i) => (
                <span key={i} className="text-xs text-[#2E86AB]/80 border border-[#2E86AB]/20 bg-[#2E86AB]/5 px-3 py-1.5 rounded-full">{s}</span>
              ))}
            </div>
          )}
          {report.redFlags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {report.redFlags.map((f, i) => (
                <span key={i} className="text-xs text-red-400/80 border border-red-500/20 bg-red-500/5 px-3 py-1.5 rounded-full">⚠ {f}</span>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 flex-wrap border-b border-white/5">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all border-b-2 ${
                activeTab === tab.id ? "text-[#2E86AB] border-[#2E86AB]" : "text-white/40 border-transparent hover:text-white/70"
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── DEAL ANALYSIS TAB ── */}
        {activeTab === "deal" && (
          <div className="grid md:grid-cols-3 gap-5">
            {/* P&L */}
            <div className="md:col-span-2 space-y-4">
              {/* Income */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Income</div>
                </div>
                {[
                  { label: "Gross Rental Income", value: deal.grossRentAnnual, sub: `${fmt(deal.grossRentMonthly)}/mo` },
                  { label: `Vacancy Loss (${Math.round((deal.vacancyLoss / deal.grossRentAnnual) * 100)}%)`, value: -deal.vacancyLoss, negative: true },
                  { label: "Effective Gross Income", value: deal.effectiveGrossIncome, bold: true },
                ].map(r => (
                  <div key={r.label} className={`flex justify-between items-center px-5 py-3 border-b border-white/[0.03] last:border-0 ${r.bold ? "bg-white/[0.02]" : ""}`}>
                    <span className={`text-sm ${r.bold ? "text-white font-medium" : "text-white/60"}`}>{r.label}</span>
                    <div className="text-right">
                      <span className={`font-semibold text-sm ${r.negative ? "text-red-400" : r.bold ? "text-white" : "text-white/80"}`}>
                        {r.negative ? "−" : ""}{fmt(Math.abs(r.value))}/yr
                      </span>
                      {r.sub && <div className="text-[10px] text-white/25">{r.sub}</div>}
                    </div>
                  </div>
                ))}
              </div>

              {/* Expenses */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Operating Expenses ({deal.expenseRatio}% expense ratio)</div>
                </div>
                {[
                  { label: "Property Tax", value: deal.propertyTax },
                  { label: "Insurance", value: deal.insurance },
                  { label: "HOA Dues", value: deal.hoaDues },
                  { label: "Maintenance (1%)", value: deal.maintenance },
                  { label: "Property Management (8%)", value: deal.propertyManagement },
                  { label: "Utilities", value: deal.utilities },
                  { label: "Capital Expenditure Reserve (0.5%)", value: deal.capEx },
                ].filter(e => e.value > 0).map(e => (
                  <div key={e.label} className="flex justify-between items-center px-5 py-2.5 border-b border-white/[0.03] last:border-0">
                    <span className="text-white/60 text-sm">{e.label}</span>
                    <span className="text-red-400/80 text-sm">−{fmt(e.value)}/yr</span>
                  </div>
                ))}
                <div className="flex justify-between items-center px-5 py-3 bg-white/[0.02] border-t border-white/8">
                  <span className="text-white font-medium text-sm">Total Expenses</span>
                  <span className="text-red-400 font-semibold text-sm">−{fmt(deal.totalExpenses)}/yr</span>
                </div>
              </div>

              {/* NOI + debt */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">NOI & Cash Flow</div>
                </div>
                {[
                  { label: "Net Operating Income (NOI)", value: deal.noi, color: "text-[#2E86AB] font-semibold" },
                  { label: `Debt Service (${rate}% · ${downPct}% down)`, value: -deal.annualDebtService, color: "text-red-400" },
                  { label: "Annual Cash Flow", value: deal.annualCashFlow, color: deal.annualCashFlow > 0 ? "text-emerald-400 font-bold" : "text-red-400 font-bold", bold: true },
                ].map(r => (
                  <div key={r.label} className={`flex justify-between items-center px-5 py-3 border-b border-white/[0.03] last:border-0 ${r.bold ? "bg-white/[0.02]" : ""}`}>
                    <span className="text-white/70 text-sm">{r.label}</span>
                    <span className={`text-sm ${r.color}`}>{r.value < 0 ? "−" : ""}{fmt(Math.abs(r.value))}/yr</span>
                  </div>
                ))}
              </div>

              {/* Sensitivity table */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-5 py-3 border-b border-white/5 bg-white/[0.02]">
                  <div className="text-xs text-white/40 uppercase tracking-widest">Vacancy Sensitivity Analysis</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/5">
                        {["Vacancy", "Cap Rate", "CoC Return", "NOI", "DSCR", "Mo. Cash Flow"].map(h => (
                          <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sensitivity.map(row => (
                        <tr key={row.vacancyRate} className={`border-b border-white/[0.03] ${row.vacancyRate === 7 ? "bg-[#2E86AB]/5" : "hover:bg-white/[0.02]"}`}>
                          <td className="px-4 py-2.5 text-white/60 text-xs">{row.vacancyRate}%{row.vacancyRate === 7 ? " ★" : ""}</td>
                          <td className={`px-4 py-2.5 text-xs font-medium ${row.capRate >= 6 ? "text-emerald-400" : row.capRate >= 5 ? "text-amber-400" : "text-red-400"}`}>{row.capRate}%</td>
                          <td className={`px-4 py-2.5 text-xs font-medium ${row.cashOnCash >= 5 ? "text-emerald-400" : row.cashOnCash >= 0 ? "text-amber-400" : "text-red-400"}`}>{row.cashOnCash}%</td>
                          <td className="px-4 py-2.5 text-white/70 text-xs">{fmtK(row.noi)}</td>
                          <td className={`px-4 py-2.5 text-xs font-medium ${row.dscr >= 1.25 ? "text-emerald-400" : row.dscr >= 1.0 ? "text-amber-400" : "text-red-400"}`}>{row.dscr}</td>
                          <td className={`px-4 py-2.5 text-xs font-medium ${row.cashFlow > 0 ? "text-emerald-400" : "text-red-400"}`}>{row.cashFlow > 0 ? "+" : ""}${row.cashFlow}/mo</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-5 py-3 text-[10px] text-white/25 border-t border-white/5">★ = base case (7% vacancy). Adjust down payment and rate sliders above to model different scenarios.</div>
              </div>
            </div>

            {/* Sidebar metrics */}
            <div className="space-y-4">
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Key Metrics</div>
                {[
                  { label: "Purchase Price", value: fmtK(property.price) },
                  { label: "Down Payment", value: `${fmtK(deal.downPayment)} (${downPct}%)` },
                  { label: "Loan Amount", value: fmtK(deal.loanAmount) },
                  { label: "Monthly Payment (P&I)", value: fmt(deal.monthlyMortgage) },
                  { label: "Gross Rent Multiplier", value: `${deal.grossRentMultiplier}x` },
                  { label: "Break-Even Occupancy", value: `${deal.breakEvenOccupancy}%` },
                  { label: "Payback Period", value: deal.paybackYears < 99 ? `${deal.paybackYears} yrs` : "N/A" },
                  { label: "Total Return (w/ 5% appr.)", value: `${deal.totalReturn}%` },
                ].map(m => (
                  <div key={m.label} className="flex justify-between py-2 border-b border-white/[0.04] last:border-0 text-xs">
                    <span className="text-white/50">{m.label}</span>
                    <span className="text-white font-medium">{m.value}</span>
                  </div>
                ))}
              </div>

              <div className={`p-5 rounded-2xl border ${GRADE_STYLE[report.investmentGrade]}`}>
                <div className="text-xs uppercase tracking-widest mb-2 opacity-70">Investment Grade</div>
                <div className="text-5xl font-bold mb-2">{report.investmentGrade}</div>
                <div className="text-xs opacity-70 leading-relaxed">
                  {report.investmentGrade === "A" ? "Strong fundamentals across cap rate, cash flow, DSCR, and GRM." :
                   report.investmentGrade === "B+" ? "Good investment with solid metrics — minor optimizations available." :
                   report.investmentGrade === "B" ? "Acceptable deal — some metrics are weak. Negotiate price or find rent upside." :
                   "Below average investment quality — significant risks or compressed returns."}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── DSCR TAB ── */}
        {activeTab === "dscr" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "DSCR", value: deal.dscr.toString(), status: deal.dscrStatus, color: DSCR_STATUS_STYLE[deal.dscrStatus] },
                { label: "NOI", value: fmtK(deal.noi), color: "text-[#2E86AB]" },
                { label: "Annual Debt Service", value: fmtK(deal.annualDebtService), color: "text-white" },
                { label: "Status", value: deal.dscrStatus, color: DSCR_STATUS_STYLE[deal.dscrStatus] },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <div className={`text-2xl font-bold mb-0.5 ${s.color}`}>{s.value}</div>
                  <div className="text-white/35 text-xs">{s.label}</div>
                </div>
              ))}
            </div>

            {/* DSCR formula */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">DSCR Formula</div>
              <div className="flex items-center gap-4 flex-wrap text-sm">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#2E86AB]">{fmtK(deal.noi)}</div>
                  <div className="text-white/35 text-xs border-t border-white/10 mt-1 pt-1">NOI</div>
                </div>
                <div className="text-white/30 text-2xl">÷</div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{fmtK(deal.annualDebtService)}</div>
                  <div className="text-white/35 text-xs border-t border-white/10 mt-1 pt-1">Annual Debt Service</div>
                </div>
                <div className="text-white/30 text-2xl">=</div>
                <div className="text-center">
                  <div className={`text-3xl font-bold ${DSCR_STATUS_STYLE[deal.dscrStatus]}`}>{deal.dscr}</div>
                  <div className="text-white/35 text-xs border-t border-white/10 mt-1 pt-1">DSCR</div>
                </div>
                <div className="ml-auto text-right hidden md:block">
                  <div className={`text-sm font-semibold ${DSCR_STATUS_STYLE[deal.dscrStatus]}`}>{deal.dscrStatus}</div>
                  <div className="text-white/30 text-xs">Most DSCR lenders require ≥1.0–1.25</div>
                </div>
              </div>
            </div>

            {/* Loan scenarios */}
            <div className="grid md:grid-cols-2 gap-4">
              {report.dscrScenarios.map(s => (
                <div key={s.label} className={`bg-white/[0.02] border rounded-2xl p-5 ${s.qualifies ? "border-white/8" : "border-white/5 opacity-60"}`}>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium text-sm">{s.label}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${s.qualifies ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" : "text-red-400 border-red-500/30 bg-red-500/10"}`}>
                          {s.qualifies ? "✓ Qualifies" : "✕ Below threshold"}
                        </span>
                      </div>
                      <div className="text-white/35 text-xs mt-0.5">{s.rate > 0 ? `${s.rate}% rate · ${100 - s.ltv}% down` : "No financing"}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`text-xl font-bold ${s.dscr === Infinity ? "text-emerald-400" : s.dscr >= 1.25 ? "text-emerald-400" : s.dscr >= 1.0 ? "text-amber-400" : "text-red-400"}`}>
                        {s.dscr === Infinity ? "∞" : s.dscr}
                      </div>
                      <div className="text-white/30 text-[10px]">DSCR</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
                    <div><div className="text-white/30 mb-0.5">Mo. Payment</div><div className="text-white font-medium">{s.monthlyPayment > 0 ? fmt(s.monthlyPayment) : "—"}</div></div>
                    <div><div className="text-white/30 mb-0.5">Cash Flow</div><div className={`font-medium ${s.monthlyCashFlow > 0 ? "text-emerald-400" : "text-red-400"}`}>{s.monthlyCashFlow > 0 ? "+" : ""}${s.monthlyCashFlow}/mo</div></div>
                    <div><div className="text-white/30 mb-0.5">CoC Return</div><div className={`font-medium ${s.cashOnCash >= 5 ? "text-emerald-400" : s.cashOnCash >= 0 ? "text-amber-400" : "text-red-400"}`}>{s.cashOnCash}%</div></div>
                  </div>
                  <p className="text-white/40 text-xs leading-relaxed">{s.note}</p>
                </div>
              ))}
            </div>

            <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/20 rounded-xl p-4 text-xs text-white/60 leading-relaxed">
              <span className="text-[#2E86AB] font-medium">DSCR Loans: </span>
              DSCR (Debt Service Coverage Ratio) loans qualify based on property cash flow, not personal income — ideal for investors with multiple properties or self-employed borrowers. Most lenders require a minimum 1.0–1.25 DSCR, 20% down, and a 680+ credit score.
            </div>
          </div>
        )}

        {/* ── PORTFOLIO TAB ── */}
        {activeTab === "portfolio" && (
          <div className="space-y-5">
            {/* Portfolio totals */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Portfolio Value", value: fmtK(portfolioTotals.value), color: "text-white" },
                { label: "Total Equity", value: fmtK(portfolioTotals.equity), color: "text-emerald-400" },
                { label: "Monthly Cash Flow", value: `$${portfolioTotals.cashFlow}/mo`, color: portfolioTotals.cashFlow > 0 ? "text-emerald-400" : "text-red-400" },
                { label: "Total NOI", value: fmtK(portfolioTotals.noi), color: "text-[#2E86AB]" },
              ].map(s => (
                <div key={s.label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-center">
                  <div className={`text-2xl font-bold mb-0.5 ${s.color}`}>{s.value}</div>
                  <div className="text-white/35 text-xs">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Portfolio table */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-white/5">
                <div className="text-xs text-white/40 uppercase tracking-widest">Properties (3 existing + 1 prospective)</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      {["Property", "Acquired", "Value", "Equity", "Rent", "NOI", "Cap Rate", "Cash Flow"].map(h => (
                        <th key={h} className="text-left text-white/30 text-xs font-medium px-4 py-2.5 whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.portfolio.map((prop, i) => {
                      const isProspective = prop.acquired === "Prospective";
                      return (
                        <tr key={prop.id} className={`border-b border-white/[0.03] ${isProspective ? "bg-[#2E86AB]/5" : "hover:bg-white/[0.02]"}`}>
                          <td className="px-4 py-3">
                            <div className={`text-xs font-medium ${isProspective ? "text-[#2E86AB]" : "text-white/80"}`}>{prop.address}</div>
                            <div className="text-white/30 text-[10px]">{prop.city}, {prop.state}</div>
                          </td>
                          <td className="px-4 py-3 text-white/40 text-xs">{isProspective ? <span className="text-[#2E86AB]">Prospective</span> : prop.acquired}</td>
                          <td className="px-4 py-3 text-white text-xs font-medium">{fmtK(prop.currentValue)}</td>
                          <td className="px-4 py-3 text-emerald-400 text-xs">{fmtK(prop.equity)}</td>
                          <td className="px-4 py-3 text-white/70 text-xs">${prop.monthlyRent.toLocaleString()}/mo</td>
                          <td className="px-4 py-3 text-[#2E86AB] text-xs">{fmtK(prop.noi)}/yr</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-medium ${prop.capRate >= 6 ? "text-emerald-400" : prop.capRate >= 5 ? "text-amber-400" : "text-red-400"}`}>{prop.capRate}%</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-medium ${prop.cashFlow > 0 ? "text-emerald-400" : "text-red-400"}`}>{prop.cashFlow > 0 ? "+" : ""}${prop.cashFlow}/mo</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-white/10 bg-white/[0.02]">
                      <td colSpan={2} className="px-4 py-3 text-white/60 font-medium text-sm">Portfolio Total</td>
                      <td className="px-4 py-3 text-white font-bold text-sm">{fmtK(portfolioTotals.value)}</td>
                      <td className="px-4 py-3 text-emerald-400 font-bold text-sm">{fmtK(portfolioTotals.equity)}</td>
                      <td colSpan={2} className="px-4 py-3 text-[#2E86AB] font-bold text-sm">{fmtK(portfolioTotals.noi)}/yr</td>
                      <td className="px-4 py-3 text-white/50 text-xs">{Math.round(portfolioTotals.noi / portfolioTotals.value * 100 * 10) / 10}% blended</td>
                      <td className="px-4 py-3 text-emerald-400 font-bold text-sm">+${portfolioTotals.cashFlow}/mo</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Equity bar */}
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
              <div className="text-xs text-white/40 uppercase tracking-widest mb-4">Equity Distribution</div>
              <div className="space-y-3">
                {report.portfolio.map(prop => {
                  const equityPct = Math.round((prop.equity / prop.currentValue) * 100);
                  const isProspective = prop.acquired === "Prospective";
                  return (
                    <div key={prop.id}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className={isProspective ? "text-[#2E86AB]" : "text-white/60"}>{prop.address.split(" ").slice(0, 3).join(" ")}, {prop.state}</span>
                        <span className="text-white/40">{equityPct}% equity · {fmtK(prop.equity)}</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-2.5 overflow-hidden flex">
                        <div className="h-full bg-[#1E3A5F]" style={{ width: `${100 - equityPct}%` }} />
                        <div className={`h-full ${isProspective ? "bg-[#2E86AB]/60" : "bg-[#2E86AB]"}`} style={{ width: `${equityPct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── EMERGING MARKETS TAB ── */}
        {activeTab === "markets" && (
          <div className="space-y-5">
            <div className="text-xs text-white/40 leading-relaxed max-w-2xl">
              LivIn's Emerging Market Scanner ranks US metros by a composite score combining population growth, job creation, rent growth, appreciation, cap rate availability, and net migration. Updated quarterly.
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {report.emergingMarkets.map(m => (
                <div key={m.city} className="bg-white/[0.02] border border-white/5 hover:border-white/10 rounded-2xl p-5 transition-all">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="text-white font-semibold">{m.city}, {m.state}</h3>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full border font-bold ${GRADE_STYLE[m.investorGrade]}`}>{m.investorGrade}</span>
                      </div>
                      <div className="text-white/35 text-xs">Net migration: {m.netMigration}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-3xl font-bold text-white">{m.score}</div>
                      <div className="text-white/30 text-[10px]">LivIn Score</div>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden mb-4">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#2E86AB] to-emerald-400" style={{ width: `${m.score}%` }} />
                  </div>

                  {/* Stats grid */}
                  <div className="grid grid-cols-4 gap-2 mb-4 text-center">
                    {[
                      { label: "Pop. Growth", value: `+${m.populationGrowth}%` },
                      { label: "Job Growth", value: `+${m.jobGrowth}%` },
                      { label: "Rent Growth", value: `+${m.rentGrowth}%` },
                      { label: "Avg Cap Rate", value: `${m.capRateAvg}%` },
                    ].map(s => (
                      <div key={s.label} className="bg-white/[0.03] rounded-lg p-2">
                        <div className="text-xs font-semibold text-[#2E86AB]">{s.value}</div>
                        <div className="text-[9px] text-white/30 mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                    <div>
                      <div className="text-white/30 mb-1.5">Catalysts</div>
                      {m.catalysts.map(c => (
                        <div key={c} className="flex items-start gap-1.5 text-emerald-400/70 mb-1">
                          <span className="shrink-0 mt-0.5">↑</span><span>{c}</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="text-white/30 mb-1.5">Risks</div>
                      {m.risks.map(r => (
                        <div key={r} className="flex items-start gap-1.5 text-amber-400/60 mb-1">
                          <span className="shrink-0 mt-0.5">⚠</span><span>{r}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-3">
                    <div className="text-white/25 text-[10px] mb-1">Top Employers</div>
                    <div className="flex flex-wrap gap-1">
                      {m.topEmployers.map(e => (
                        <span key={e} className="text-[10px] text-white/40 border border-white/8 bg-white/5 px-2 py-0.5 rounded-full">{e}</span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 flex justify-between text-xs text-white/30">
                    <span>Median rent: ${m.medianRent.toLocaleString()}/mo</span>
                    <span>Median price: {fmtK(m.medianPrice)}</span>
                    <span>{m.inventoryMonths}mo inventory</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
