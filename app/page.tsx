"use client";

import { useState } from "react";

const PILLARS = [
  { num: "01", title: "Dream & Discovery Engine", desc: "AI matches your life stage to the right property, neighborhood, and financial profile." },
  { num: "02", title: "Financial Readiness Hub", desc: "Soft-pull credit assessment, DTI modeling, and a personalized Path to Purchase timeline." },
  { num: "03", title: "Neighborhood Intelligence", desc: "7-year crime trends, FEMA flood zones, HOA health scores, and a proprietary Opportunity Score." },
  { num: "04", title: "Offer & Negotiation AI", desc: "AI-powered offer strategy with escalation clause builder and seller motivation analysis." },
  { num: "05", title: "Due Diligence Suite", desc: "Inspection analysis, CLUE reports, title insurance marketplace, and environmental hazard flags." },
  { num: "06", title: "Mortgage & Closing OS", desc: "Real-time milestone dashboard from rate lock to clear-to-close with RESPA compliance checker." },
  { num: "07", title: "Move & Settle Platform", desc: "Post-close concierge covering 40+ tasks — utilities, DMV, school enrollment, and more." },
  { num: "08", title: "Home Ownership OS", desc: "AI maintenance scheduling, equity dashboard, contractor vetting, and a Zestimate challenger." },
  { num: "09", title: "Investment Intelligence", desc: "Cap rate calculators, DSCR tools, portfolio dashboard, and emerging market scanner." },
  { num: "10", title: "Short-Term Rental Engine", desc: "STR permit tracking for 500+ cities, dynamic pricing AI, and HOA restriction database." },
  { num: "11", title: "Long-Term Rental OS", desc: "State-specific leases, FCRA-compliant tenant screening, rent optimization, and eviction guides." },
  { num: "12", title: "Foreclosure & Distressed Assets", desc: "Daily lis pendens feeds from 3,100+ counties, REO aggregator, and deal scoring engine." },
  { num: "13", title: "Climate & Risk Intelligence", desc: "Climate-Adjusted Value™ — the only metric that prices long-term climate risk into property value." },
  { num: "14", title: "Wealth & Tax Optimization", desc: "Cost segregation, 1031 exchange tracker, Opportunity Zone navigator, and QOZ fund directory." },
  { num: "15", title: "Exit & Legacy Planning", desc: "Sale timing optimizer, step-up basis planning, DST structures, and UPREIT pathways." },
];

const COMPETITORS = [
  { name: "Zillow", scope: "Search only" },
  { name: "Redfin", scope: "Search + agents" },
  { name: "BiggerPockets", scope: "Investor community" },
  { name: "Buildium", scope: "PM only" },
  { name: "Opendoor", scope: "iBuying only" },
  { name: "LivIn.com", scope: "All 15 stages", highlight: true },
];

const STAGES = [
  "Dream", "Finance", "Search", "Offer", "Inspect",
  "Close", "Move", "Own", "Invest", "Rent", "Exit"
];

export default function Home() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      if (res.ok) setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-[#0a0f1e] text-white font-sans antialiased">

      {/* ── NAV ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0f1e]/90 backdrop-blur border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/40">.com</span>
          </span>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
            <a href="#vision" className="hover:text-white transition-colors">Vision</a>
            <a href="#pillars" className="hover:text-white transition-colors">Platform</a>
            <a href="#market" className="hover:text-white transition-colors">Market</a>
            <a href="/discover" className="hover:text-white transition-colors text-[#2E86AB]">Try Discovery →</a>
            <a href="/financial" className="hover:text-white transition-colors">Readiness Hub</a>
            <a href="/neighborhood" className="hover:text-white transition-colors">Neighborhoods</a>
            <a href="#waitlist" className="hover:text-white transition-colors">Investors</a>
          </div>
          <a href="#waitlist"
            className="bg-[#2E86AB] hover:bg-[#247496] text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors">
            Get Early Access
          </a>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(46,134,171,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(46,134,171,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-[#2E86AB]/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 py-32 text-center">
          <div className="inline-flex items-center gap-2 bg-[#2E86AB]/10 border border-[#2E86AB]/30 text-[#2E86AB] text-xs font-medium px-3 py-1.5 rounded-full mb-8">
            <span className="w-1.5 h-1.5 bg-[#2E86AB] rounded-full animate-pulse" />
            AI-Native Real Estate OS · US Market Launch 2026
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.08] mb-6">
            Own Every Stage of<br />
            <span className="text-[#2E86AB]">the Property Journey</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/60 max-w-3xl mx-auto mb-12 leading-relaxed">
            LivIn.com is the first AI-native platform covering all 15 stages of property ownership —
            from your first home search to multi-generational wealth creation.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mb-16 max-w-4xl mx-auto">
            {STAGES.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <span className="bg-white/5 border border-white/10 text-white/70 text-xs px-3 py-1.5 rounded-full hover:border-[#2E86AB]/50 hover:text-white transition-all">
                  {s}
                </span>
                {i < STAGES.length - 1 && <span className="text-[#2E86AB]/40 text-xs">→</span>}
              </div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/discover"
              className="bg-[#2E86AB] hover:bg-[#247496] text-white font-semibold px-8 py-4 rounded-xl text-lg transition-all hover:shadow-[0_0_40px_rgba(46,134,171,0.4)]">
              Try Discovery Engine →
            </a>
            <a href="#waitlist"
              className="border border-white/20 hover:border-white/40 text-white/80 hover:text-white font-medium px-8 py-4 rounded-xl text-lg transition-all">
              Join the Waitlist
            </a>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { val: "15", label: "Platform Pillars" },
            { val: "$47T", label: "US Real Estate Market" },
            { val: "130M+", label: "US Properties" },
            { val: "20M+", label: "Investor-Owners" },
          ].map(s => (
            <div key={s.label}>
              <div className="text-4xl md:text-5xl font-bold text-[#2E86AB] mb-2">{s.val}</div>
              <div className="text-white/50 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── VISION ── */}
      <section id="vision" className="py-32 max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">The Problem</div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Every platform owns<br />one slice of your journey.
            </h2>
            <p className="text-white/60 text-lg mb-8 leading-relaxed">
              Zillow helps you search. Buildium manages your rentals. Opendoor buys your home.
              But no platform connects the full picture — and that disconnection costs you money at every stage.
            </p>
            <p className="text-white/60 text-lg leading-relaxed">
              LivIn.com changes this. Our AI layer learns from every interaction — your search history
              informs your investment strategy, your ownership data improves your next purchase,
              your tax situation shapes your exit timing.
            </p>
          </div>
          <div className="space-y-3">
            {COMPETITORS.map(c => (
              <div key={c.name}
                className={`flex items-center justify-between p-4 rounded-xl border ${c.highlight
                  ? "bg-[#2E86AB]/10 border-[#2E86AB]/40 text-white"
                  : "bg-white/[0.02] border-white/5 text-white/50"
                  }`}>
                <span className={`font-semibold ${c.highlight ? "text-[#2E86AB]" : ""}`}>{c.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm">{c.scope}</span>
                  {c.highlight && (
                    <span className="bg-[#2E86AB] text-white text-xs px-2 py-0.5 rounded-full font-medium">
                      Only platform
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PILLARS ── */}
      <section id="pillars" className="py-32 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">The Platform</div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">15 Pillars. One Platform.</h2>
            <p className="text-white/60 text-lg max-w-2xl mx-auto">
              The only real estate OS that covers every stage — and gets smarter with each one.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PILLARS.map(p => (
              <div key={p.num}
                className="group bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-[#2E86AB]/30 rounded-2xl p-6 transition-all cursor-default">
                <div className="text-[#2E86AB]/50 text-xs font-mono mb-3 group-hover:text-[#2E86AB] transition-colors">
                  {p.num}
                </div>
                <h3 className="text-white font-semibold mb-2 leading-snug">{p.title}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── US MARKET ── */}
      <section id="market" className="py-32 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">US-First</div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">Built for America</h2>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            Eight intelligence modules exclusive to the US market — built around American law, finance, and risk.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: "🏚️", title: "Foreclosure Intelligence™", desc: "Daily lis pendens feeds from 3,100+ US counties with deal scoring" },
            { icon: "🌡️", title: "Climate Risk Engine", desc: "Climate-Adjusted Value™ — 30-year insurance cost modeling and FEMA integration" },
            { icon: "🏘️", title: "HOA Intelligence Center", desc: "350,000+ community database with reserve fund health scoring" },
            { icon: "📍", title: "Opportunity Zone Navigator", desc: "All 8,764 QOZs mapped with tax benefit calculator" },
            { icon: "🏠", title: "STR Analytics Suite", desc: "STR permit compliance for 500+ cities with dynamic pricing AI" },
            { icon: "🎖️", title: "VA & Military Hub", desc: "VA loan tools, BAH optimizer, and PCS relocation support" },
            { icon: "🔑", title: "First-Time Buyer Accelerator", desc: "2,000+ down payment assistance programs with 10-year rent-vs-buy modeling" },
            { icon: "🏢", title: "Commercial Bridge", desc: "Cap rate benchmarks, NOI calculator, and mixed-use zoning identifier" },
          ].map(m => (
            <div key={m.title} className="bg-white/[0.02] border border-white/5 hover:border-[#2E86AB]/20 rounded-2xl p-6 transition-all">
              <div className="text-3xl mb-4">{m.icon}</div>
              <h3 className="text-white font-semibold mb-2 text-sm">{m.title}</h3>
              <p className="text-white/45 text-xs leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── ROADMAP ── */}
      <section className="py-20 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Launch Roadmap</h2>
            <p className="text-white/50">42-month path to full lifecycle coverage</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { phase: "Phase 1", months: "M1–6", label: "Foundation", pillars: "1–3" },
              { phase: "Phase 2", months: "M7–12", label: "Transaction", pillars: "4–6" },
              { phase: "Phase 3", months: "M13–18", label: "Ownership", pillars: "7–8" },
              { phase: "Phase 4", months: "M19–24", label: "Investment", pillars: "9–11" },
              { phase: "Phase 5", months: "M25–30", label: "Intelligence", pillars: "12–13" },
              { phase: "Phase 6", months: "M31–36", label: "Wealth", pillars: "14–15" },
              { phase: "Phase 7", months: "M37–42", label: "Ecosystem", pillars: "All 15" },
            ].map((r, i) => (
              <div key={r.phase}
                className={`rounded-xl p-4 text-center border ${i === 0
                  ? "bg-[#2E86AB]/20 border-[#2E86AB]/40"
                  : "bg-white/[0.02] border-white/5"
                  }`}>
                <div className="text-[#2E86AB] text-xs font-mono mb-1">{r.months}</div>
                <div className="text-white font-semibold text-sm mb-1">{r.label}</div>
                <div className="text-white/40 text-xs">Pillars {r.pillars}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WAITLIST ── */}
      <section id="waitlist" className="py-32">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">Early Access</div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Be Part of the Future<br />of Real Estate
          </h2>
          <p className="text-white/60 text-lg mb-12 leading-relaxed">
            We&apos;re opening early access to investors, partners, and forward-thinking real estate professionals.
            Join the waitlist and be first in line.
          </p>
          {submitted ? (
            <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/30 rounded-2xl p-10">
              <div className="text-5xl mb-4">✓</div>
              <h3 className="text-2xl font-bold text-white mb-2">You&apos;re on the list.</h3>
              <p className="text-white/60">We&apos;ll be in touch soon with next steps.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="email"
                required
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/60 text-white placeholder-white/30 rounded-xl px-5 py-4 text-base outline-none transition-colors"
              />
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/60 text-white/80 rounded-xl px-5 py-4 text-base outline-none transition-colors appearance-none"
              >
                <option value="" className="bg-[#0a0f1e]">I am a... (select your role)</option>
                <option value="homebuyer" className="bg-[#0a0f1e]">Home Buyer / Owner</option>
                <option value="investor" className="bg-[#0a0f1e]">Real Estate Investor</option>
                <option value="agent" className="bg-[#0a0f1e]">Real Estate Agent / Broker</option>
                <option value="landlord" className="bg-[#0a0f1e]">Landlord / Property Manager</option>
                <option value="developer" className="bg-[#0a0f1e]">Developer / Builder</option>
                <option value="vc" className="bg-[#0a0f1e]">Investor / VC / Partner</option>
              </select>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2E86AB] hover:bg-[#247496] disabled:opacity-60 text-white font-semibold py-4 rounded-xl text-lg transition-all hover:shadow-[0_0_40px_rgba(46,134,171,0.4)]">
                {loading ? "Joining..." : "Join the Waitlist →"}
              </button>
              <p className="text-white/30 text-xs">No spam. Unsubscribe anytime.</p>
            </form>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </span>
          <p className="text-white/30 text-sm">© 2026 LivIn.com. All rights reserved.</p>
          <p className="text-white/20 text-xs">The Bloomberg Terminal of American Real Estate.</p>
        </div>
      </footer>

    </main>
  );
}
