"use client";

import { useState } from "react";
import Link from "next/link";

const METRICS = [
  { val: "$47T", label: "US Real Estate Market", sub: "Largest asset class in the world" },
  { val: "130M+", label: "US Properties", sub: "Residential + commercial" },
  { val: "20M+", label: "Investor-Owners", sub: "Own 2+ properties" },
  { val: "$0", label: "Full-lifecycle incumbent", sub: "No one owns all 15 stages" },
];

const PHASES = [
  { phase: "Phase 1", timeline: "Months 1–6", label: "Foundation", pillars: "Pillars 1–3", detail: "Discovery Engine, Financial Readiness Hub, Neighborhood Intelligence" },
  { phase: "Phase 2", timeline: "Months 7–12", label: "Transaction", pillars: "Pillars 4–6", detail: "Offer AI, Due Diligence Suite, Mortgage & Closing OS" },
  { phase: "Phase 3", timeline: "Months 13–18", label: "Ownership", pillars: "Pillars 7–8", detail: "Move & Settle Platform, Home Ownership OS" },
  { phase: "Phase 4", timeline: "Months 19–24", label: "Investment", pillars: "Pillars 9–11", detail: "Investment Intelligence, STR Engine, Long-Term Rental OS" },
  { phase: "Phase 5", timeline: "Months 25–30", label: "Intelligence", pillars: "Pillars 12–13", detail: "Foreclosure Intel, Climate Risk Engine" },
  { phase: "Phase 6", timeline: "Months 31–36", label: "Wealth", pillars: "Pillars 14–15", detail: "Tax Optimization, Exit & Legacy Planning" },
  { phase: "Phase 7", timeline: "Months 37–42", label: "Ecosystem", pillars: "All 15", detail: "AI compounds across all pillars; marketplace monetization at scale" },
];

const MOATS = [
  {
    title: "Data Flywheel",
    desc: "Every transaction, search, and maintenance request makes the AI smarter for every user. Compounds with scale — impossible to replicate without the user base.",
    icon: "⚡",
  },
  {
    title: "Lifecycle Lock-in",
    desc: "A user who closes a mortgage, manages maintenance, and tracks equity through LivIn.com does not leave. ARPU grows with every stage adopted.",
    icon: "🔒",
  },
  {
    title: "US-First Depth",
    desc: "8 intelligence modules purpose-built for American law, finance, and risk — HOA databases, Opportunity Zones, VA loan tools, climate risk modeling.",
    icon: "🇺🇸",
  },
  {
    title: "Network Effects",
    desc: "Agent tools, lender marketplace, contractor vetting, and tenant screening create cross-side network effects no single-stage player can achieve.",
    icon: "🕸️",
  },
];

const REVENUE = [
  { stream: "SaaS Subscriptions", desc: "Tiered plans for homeowners, investors, and professionals", model: "Monthly / Annual" },
  { stream: "Marketplace Commissions", desc: "Lenders, title companies, inspectors, contractors, warranty providers", model: "% of transaction" },
  { stream: "Data & Intelligence APIs", desc: "Climate-Adjusted Value™, Foreclosure Intel™, HOA scores licensed to institutions", model: "Per seat / API call" },
  { stream: "Professional Tools", desc: "Agent co-pilot, property manager OS, developer analytics suite", model: "Per seat" },
  { stream: "Financial Products", desc: "Mortgage referral, HELOC origination, DSCR loan marketplace", model: "Referral / origination fee" },
];

export default function InvestorsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [firm, setFirm] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role: `INVESTOR: ${firm} — ${message}` }),
      });
      if (res.ok) setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bg-[#0a0f1e] text-white font-sans antialiased">

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0f1e]/90 backdrop-blur border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold tracking-tight">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/40">.com</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="bg-[#2E86AB]/10 border border-[#2E86AB]/30 text-[#2E86AB] text-xs px-3 py-1 rounded-full">
              Investor Overview
            </span>
            <a href="#contact"
              className="bg-[#2E86AB] hover:bg-[#247496] text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors">
              Request Deck
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(46,134,171,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(46,134,171,0.03)_1px,transparent_1px)] bg-[size:48px_48px]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-[#2E86AB]/8 rounded-full blur-[150px] pointer-events-none" />
        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[#2E86AB]/10 border border-[#2E86AB]/30 text-[#2E86AB] text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            Investor Overview · Confidential
          </div>
          <h1 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
            The Bloomberg Terminal<br />
            <span className="text-[#2E86AB]">of American Real Estate</span>
          </h1>
          <p className="text-xl text-white/60 max-w-3xl mx-auto leading-relaxed">
            LivIn.com is building the first AI-native operating system for the entire property lifecycle —
            a $47 trillion market where no single platform owns more than one stage.
          </p>
        </div>
      </section>

      {/* MARKET METRICS */}
      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {METRICS.map(m => (
            <div key={m.label}>
              <div className="text-4xl md:text-5xl font-bold text-[#2E86AB] mb-2">{m.val}</div>
              <div className="text-white font-medium mb-1">{m.label}</div>
              <div className="text-white/40 text-xs">{m.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* THE OPPORTUNITY */}
      <section className="py-28 max-w-6xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-start">
          <div>
            <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">The Opportunity</div>
            <h2 className="text-4xl font-bold mb-6 leading-tight">A $47T market with no operating system</h2>
            <p className="text-white/60 text-lg mb-6 leading-relaxed">
              Real estate is the largest asset class in the world. Americans own $47 trillion in property.
              Yet the software serving this market is fragmented across dozens of single-stage tools —
              each owning a slice, none owning the lifecycle.
            </p>
            <p className="text-white/60 text-lg mb-8 leading-relaxed">
              The average American homeowner touches 6–8 different platforms over the life of a property.
              Every handoff is friction, lost data, and lost revenue. LivIn.com eliminates all of it.
            </p>
            <div className="space-y-3">
              {[
                "Zillow owns search. Stops at listing.",
                "Opendoor owns iBuying. No buyer journey.",
                "Buildium owns management. No acquisition.",
                "BiggerPockets owns community. No tools.",
              ].map(line => (
                <div key={line} className="flex items-start gap-3 text-white/50 text-sm">
                  <span className="text-red-400/60 mt-0.5">✕</span>
                  {line}
                </div>
              ))}
              <div className="flex items-start gap-3 text-white text-sm pt-2">
                <span className="text-[#2E86AB] mt-0.5">✓</span>
                <span>LivIn.com owns all 15 stages. One platform. Compounding intelligence.</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-white/40 text-xs uppercase tracking-widest mb-6">The 15-Stage Lifecycle</div>
            {[
              "Dream & Discovery", "Financial Readiness", "Neighborhood Intelligence",
              "Offer & Negotiation", "Due Diligence", "Mortgage & Closing",
              "Move & Settle", "Home Ownership OS", "Investment Intelligence",
              "Short-Term Rental", "Long-Term Rental", "Foreclosure Intel",
              "Climate & Risk", "Wealth & Tax", "Exit & Legacy"
            ].map((stage, i) => (
              <div key={stage} className="flex items-center gap-3">
                <span className="text-[#2E86AB]/40 font-mono text-xs w-6 shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1 bg-[#2E86AB]/10 rounded-lg px-4 py-2.5 border border-[#2E86AB]/10 hover:border-[#2E86AB]/30 transition-colors">
                  <span className="text-white/80 text-sm">{stage}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MOATS */}
      <section className="py-24 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">Defensibility</div>
            <h2 className="text-4xl font-bold">Why this moat deepens over time</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {MOATS.map(m => (
              <div key={m.title} className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 hover:border-[#2E86AB]/20 transition-all">
                <div className="text-3xl mb-4">{m.icon}</div>
                <h3 className="text-xl font-bold mb-3">{m.title}</h3>
                <p className="text-white/55 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVENUE */}
      <section className="py-28 max-w-6xl mx-auto px-6">
        <div className="text-center mb-14">
          <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">Business Model</div>
          <h2 className="text-4xl font-bold mb-4">Multiple compounding revenue streams</h2>
          <p className="text-white/50 text-lg">Each stage unlocked adds a new monetization layer</p>
        </div>
        <div className="space-y-3">
          {REVENUE.map((r, i) => (
            <div key={r.stream} className={`flex items-center gap-6 p-5 rounded-xl border ${i === 0 ? "bg-[#2E86AB]/10 border-[#2E86AB]/20" : "bg-white/[0.02] border-white/5"}`}>
              <span className="text-[#2E86AB] font-mono text-xs w-5 shrink-0">{i + 1}</span>
              <div className="flex-1">
                <div className="text-white font-semibold mb-0.5">{r.stream}</div>
                <div className="text-white/45 text-sm">{r.desc}</div>
              </div>
              <span className="shrink-0 bg-white/5 border border-white/10 text-white/50 text-xs px-3 py-1 rounded-full whitespace-nowrap">
                {r.model}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ROADMAP */}
      <section className="py-20 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">Execution</div>
            <h2 className="text-4xl font-bold mb-4">42-Month Roadmap</h2>
            <p className="text-white/50">Staged rollout — each phase is independently monetizable</p>
          </div>
          <div className="space-y-3">
            {PHASES.map((p, i) => (
              <div key={p.phase} className={`grid md:grid-cols-[120px_120px_140px_1fr] gap-4 items-center p-5 rounded-xl border ${i === 0 ? "bg-[#2E86AB]/10 border-[#2E86AB]/30" : "bg-white/[0.02] border-white/5"}`}>
                <span className="text-[#2E86AB] text-sm font-semibold">{p.phase}</span>
                <span className="text-white/40 text-sm font-mono">{p.timeline}</span>
                <span className="text-white font-medium text-sm">{p.label}</span>
                <span className="text-white/50 text-sm">{p.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VISION STATEMENT */}
      <section className="py-24 max-w-4xl mx-auto px-6 text-center">
        <blockquote className="text-2xl md:text-3xl font-medium text-white/80 leading-relaxed italic">
          &ldquo;By 2030, LivIn.com is the financial operating system for American real estate.
          Users don&apos;t visit LivIn.com to search for homes — they live inside it.&rdquo;
        </blockquote>
        <p className="text-white/30 mt-6 text-sm">— LivIn.com Founding Vision</p>
      </section>

      {/* CONTACT */}
      <section id="contact" className="py-24 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-xl mx-auto px-6 text-center">
          <div className="text-[#2E86AB] text-sm font-medium uppercase tracking-widest mb-4">Get in Touch</div>
          <h2 className="text-4xl font-bold mb-4">Request the Full Deck</h2>
          <p className="text-white/50 mb-10">We&apos;re in early conversations with investors and strategic partners. Reach out to learn more.</p>
          {submitted ? (
            <div className="bg-[#2E86AB]/10 border border-[#2E86AB]/30 rounded-2xl p-10">
              <div className="text-4xl mb-3">✓</div>
              <h3 className="text-xl font-bold mb-2">Message received.</h3>
              <p className="text-white/50 text-sm">We&apos;ll be in touch within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <input type="text" required placeholder="Your name" value={name} onChange={e => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/60 text-white placeholder-white/30 rounded-xl px-5 py-4 outline-none transition-colors" />
              <input type="email" required placeholder="Work email" value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/60 text-white placeholder-white/30 rounded-xl px-5 py-4 outline-none transition-colors" />
              <input type="text" placeholder="Firm / Organization" value={firm} onChange={e => setFirm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/60 text-white placeholder-white/30 rounded-xl px-5 py-4 outline-none transition-colors" />
              <textarea placeholder="What are you looking to learn? (optional)" value={message} onChange={e => setMessage(e.target.value)} rows={3}
                className="w-full bg-white/5 border border-white/10 focus:border-[#2E86AB]/60 text-white placeholder-white/30 rounded-xl px-5 py-4 outline-none transition-colors resize-none" />
              <button type="submit" disabled={loading}
                className="w-full bg-[#2E86AB] hover:bg-[#247496] disabled:opacity-60 text-white font-semibold py-4 rounded-xl text-base transition-all">
                {loading ? "Sending..." : "Request the Full Deck →"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold">
            <span className="text-white">Liv</span><span className="text-[#2E86AB]">In</span>
            <span className="text-white/30">.com</span>
          </Link>
          <p className="text-white/20 text-xs">This document is confidential and intended solely for the recipient.</p>
          <Link href="/" className="text-white/30 text-sm hover:text-white/60 transition-colors">← Back to main site</Link>
        </div>
      </footer>

    </main>
  );
}
