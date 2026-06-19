import type { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type MilestoneStatus = "Completed" | "In Progress" | "Upcoming" | "Blocked";

export interface Milestone {
  id: string;
  day: number; // day from acceptance
  label: string;
  description: string;
  status: MilestoneStatus;
  owner: "Buyer" | "Lender" | "Title" | "Agent" | "Seller";
  respaRequirement?: string; // if RESPA-regulated, what the rule is
  blockers?: string[];
}

export interface LoanEstimateLine {
  section: string;
  label: string;
  amount: number;
  tolerance: "Zero" | "10%" | "Can Change"; // RESPA tolerance bucket
  flag?: "Over Tolerance" | "OK" | "Watch";
}

export interface RateLockStatus {
  rate: number;
  apr: number;
  lockedDays: number;
  expiresDay: number; // day from acceptance
  floatDownAvailable: boolean;
  currentMarketRate: number;
  trend: "Rising" | "Falling" | "Flat";
  advice: string;
}

export interface RespaItem {
  rule: string;
  deadline: string;
  status: "Met" | "Pending" | "Overdue";
  description: string;
}

export interface ClosingCostCategory {
  name: string;
  items: { label: string; amount: number; paidBy: "Buyer" | "Seller" | "Lender"; negotiable: boolean }[];
}

export interface ClosingTimeline {
  property: Property;
  loanAmount: number;
  downPayment: number;
  downPaymentPct: number;
  milestones: Milestone[];
  currentDay: number; // simulated current day in process
  rateLock: RateLockStatus;
  loanEstimateLines: LoanEstimateLine[];
  respaItems: RespaItem[];
  closingCosts: ClosingCostCategory[];
  totalClosingCosts: number;
  cashToClose: number;
  projectedCloseDay: number;
  cdReceivedDay: number; // Closing Disclosure — must be 3 biz days before close
  clearToCloseDay: number;
  lenderCredits: number;
  sellerCredits: number;
}

// ── Engine ─────────────────────────────────────────────────────────────────

export function generateClosingTimeline(p: Property, simDay = 18): ClosingTimeline {
  const downPaymentPct = 0.20;
  const loanAmount = Math.round(p.price * (1 - downPaymentPct));
  const downPayment = p.price - loanAmount;
  const rate = 6.875;
  const apr = 7.12;
  const lenderCredits = Math.round(loanAmount * 0.005); // 0.5% lender credit
  const sellerCredits = 5000;

  // Milestones across ~30-day close
  const milestones: Milestone[] = [
    {
      id: "m1", day: 0, label: "Purchase Agreement Signed",
      description: "Fully executed contract received by all parties. Clock starts now.",
      status: "Completed", owner: "Agent",
    },
    {
      id: "m2", day: 1, label: "Earnest Money Deposited",
      description: "Earnest money wired to escrow / title company.",
      status: "Completed", owner: "Buyer",
      respaRequirement: "Funds must be held in a federally insured account",
    },
    {
      id: "m3", day: 1, label: "Loan Application Submitted",
      description: "Full 1003 application submitted to lender with all documentation.",
      status: "Completed", owner: "Buyer",
    },
    {
      id: "m4", day: 3, label: "Loan Estimate Received",
      description: "Lender issues Loan Estimate — review all fees carefully before proceeding.",
      status: "Completed", owner: "Lender",
      respaRequirement: "Lender must deliver LE within 3 business days of application (RESPA §1026.19)",
    },
    {
      id: "m5", day: 3, label: "Loan Estimate Acknowledged",
      description: "Buyer reviews and acknowledges receipt of Loan Estimate.",
      status: "Completed", owner: "Buyer",
      respaRequirement: "Buyer has 10 business days to accept — no fees collected until acknowledged",
    },
    {
      id: "m6", day: 5, label: "Home Inspection Completed",
      description: "Licensed inspector walked the property. Report delivered.",
      status: "Completed", owner: "Buyer",
    },
    {
      id: "m7", day: 7, label: "Rate Locked",
      description: `Rate locked at ${rate}% (${apr}% APR) for 30 days — expires Day 37.`,
      status: "Completed", owner: "Buyer",
    },
    {
      id: "m8", day: 8, label: "Title Search Ordered",
      description: "Title company conducting full 40-year title search.",
      status: "Completed", owner: "Title",
    },
    {
      id: "m9", day: 10, label: "Due Diligence Period Expires",
      description: "Inspection negotiations concluded. Repair credit of $4,500 agreed.",
      status: "Completed", owner: "Agent",
    },
    {
      id: "m10", day: 12, label: "Appraisal Ordered",
      description: "Lender-ordered appraisal scheduled with AMC. Appraiser assigned.",
      status: "Completed", owner: "Lender",
    },
    {
      id: "m11", day: 15, label: "Documentation Package Submitted",
      description: "All income, asset, and employment docs submitted to underwriting.",
      status: "Completed", owner: "Buyer",
    },
    {
      id: "m12", day: 17, label: "Appraisal Completed",
      description: `Appraisal value: $${Math.round(p.price * 1.01).toLocaleString()} — property appraised at/above purchase price.`,
      status: simDay >= 17 ? "Completed" : "Upcoming", owner: "Lender",
    },
    {
      id: "m13", day: 18, label: "File Sent to Underwriting",
      description: "Complete loan file submitted to underwriter for credit and compliance review.",
      status: simDay >= 18 ? "In Progress" : "Upcoming", owner: "Lender",
    },
    {
      id: "m14", day: 22, label: "Underwriting Decision",
      description: "Underwriter issues approval, conditional approval, or denial.",
      status: simDay >= 22 ? "Completed" : "Upcoming", owner: "Lender",
      blockers: simDay < 22 ? ["Awaiting underwriting review — typical 3–5 business days"] : undefined,
    },
    {
      id: "m15", day: 23, label: "Conditions Cleared",
      description: "All underwriting conditions (PTD conditions) satisfied and documented.",
      status: simDay >= 23 ? "Completed" : "Upcoming", owner: "Buyer",
    },
    {
      id: "m16", day: 25, label: "Clear to Close (CTC) Issued",
      description: "Lender issues CTC — all conditions cleared, loan approved for closing.",
      status: simDay >= 25 ? "Completed" : "Upcoming", owner: "Lender",
    },
    {
      id: "m17", day: 25, label: "Closing Disclosure Issued",
      description: "Final Closing Disclosure issued with all final fees. 3 business day waiting period begins.",
      status: simDay >= 25 ? "Completed" : "Upcoming", owner: "Lender",
      respaRequirement: "CD must be received 3 business days before consummation (TRID rule)",
    },
    {
      id: "m18", day: 28, label: "Final Walkthrough",
      description: "Buyer walks property to confirm condition matches contract. Repairs verified.",
      status: simDay >= 28 ? "Completed" : "Upcoming", owner: "Buyer",
    },
    {
      id: "m19", day: 30, label: "Closing Day",
      description: "Sign documents, wire funds, receive keys. Transaction recorded with county.",
      status: simDay >= 30 ? "Completed" : "Upcoming", owner: "Title",
    },
  ];

  // Rate lock
  const rateLock: RateLockStatus = {
    rate, apr,
    lockedDays: 30,
    expiresDay: 37,
    floatDownAvailable: true,
    currentMarketRate: 7.0,
    trend: "Rising",
    advice: "Your locked rate is below current market — no action needed. Float-down available if market drops 0.25%+ before closing.",
  };

  // Loan Estimate lines
  const loanEstimateLines: LoanEstimateLine[] = ([
    // Section A — Origination
    { section: "A", label: "Origination Charge (1% of loan)", amount: Math.round(loanAmount * 0.01), tolerance: "Zero", flag: "OK" },
    { section: "A", label: "Application Fee", amount: 495, tolerance: "Zero", flag: "OK" },
    // Section B — Services you cannot shop for
    { section: "B", label: "Appraisal Fee", amount: 625, tolerance: "Zero", flag: "OK" },
    { section: "B", label: "Credit Report", amount: 35, tolerance: "Zero", flag: "OK" },
    { section: "B", label: "Flood Determination", amount: 12, tolerance: "Zero", flag: "OK" },
    // Section C — Services you can shop for
    { section: "C", label: "Title — Lender's Policy", amount: 850, tolerance: "10%", flag: "OK" },
    { section: "C", label: "Title — Settlement / Closing Fee", amount: 550, tolerance: "10%", flag: "OK" },
    { section: "C", label: "Pest Inspection", amount: 125, tolerance: "10%", flag: "OK" },
    // Section E — Prepaid
    { section: "E", label: "Prepaid Interest (15 days @ rate)", amount: Math.round(loanAmount * (rate / 100) / 365 * 15), tolerance: "Can Change", flag: "OK" },
    { section: "E", label: "Homeowner's Insurance Premium (1 yr)", amount: Math.round(p.price * 0.006), tolerance: "Can Change", flag: "OK" },
    // Section F — Initial Escrow
    { section: "F", label: "Property Tax Escrow (3 months)", amount: Math.round(p.price * 0.012 / 4), tolerance: "Can Change", flag: "OK" },
    { section: "F", label: "Homeowner's Insurance Escrow (3 mo)", amount: Math.round(p.price * 0.006 / 4), tolerance: "Can Change", flag: "OK" },
    // Section H — Other
    { section: "H", label: "HOA Transfer Fee", amount: p.neighborhood.hoaFee ?? 0 > 0 ? 350 : 0, tolerance: "Can Change", flag: "OK" },
    { section: "H", label: "Recording Fees", amount: 225, tolerance: "Zero", flag: "OK" },
    // Owner's title insurance (not on LE but buyer cost)
    { section: "H", label: "Owner's Title Insurance", amount: Math.round(p.price * 0.004), tolerance: "Can Change", flag: "OK" },
  ] as LoanEstimateLine[]).filter(l => l.amount > 0);

  // RESPA compliance checklist
  const respaItems: RespaItem[] = [
    {
      rule: "Loan Estimate within 3 days",
      deadline: "Day 3",
      status: simDay >= 3 ? "Met" : "Pending",
      description: "Lender must deliver LE within 3 business days of receiving your completed application (RESPA §1026.19(e)).",
    },
    {
      rule: "No fees before LE acknowledged",
      deadline: "Day 3",
      status: simDay >= 3 ? "Met" : "Pending",
      description: "Lender cannot collect fees (except credit report) before you receive and acknowledge the LE.",
    },
    {
      rule: "Zero-tolerance fee comparison",
      deadline: "Day 25",
      status: simDay >= 25 ? "Met" : "Pending",
      description: "Section A & B fees on Closing Disclosure must match LE exactly. Any increase is a RESPA violation.",
    },
    {
      rule: "10% tolerance bucket check",
      deadline: "Day 25",
      status: simDay >= 25 ? "Met" : "Pending",
      description: "Section C fees can increase by no more than 10% in aggregate vs. LE. Lender must cure any overages at closing.",
    },
    {
      rule: "Closing Disclosure 3-day rule",
      deadline: "Day 25",
      status: simDay >= 25 ? "Met" : "Pending",
      description: "You must receive the CD at least 3 business days before closing. Lender cannot waive this period.",
    },
    {
      rule: "Servicing transfer notice",
      deadline: "Day 15",
      status: simDay >= 15 ? "Met" : "Pending",
      description: "If your loan will be sold to a servicer, lender must disclose this on the LE (Section K).",
    },
    {
      rule: "Escrow account limits",
      deadline: "Close",
      status: "Pending",
      description: "RESPA limits initial escrow to 2 months of taxes/insurance, plus a 1/6 cushion. Review escrow analysis at closing.",
    },
  ];

  // Closing costs breakdown
  const loanOrigination = Math.round(loanAmount * 0.01) + 495;
  const thirdPartyFees = 625 + 35 + 12 + 850 + 550 + 125;
  const prepaidItems = Math.round(loanAmount * (rate / 100) / 365 * 15) + Math.round(p.price * 0.006);
  const escrowSetup = Math.round(p.price * 0.012 / 4) + Math.round(p.price * 0.006 / 4);
  const otherFees = (p.neighborhood.hoaFee ?? 0) > 0 ? 350 : 0 + 225 + Math.round(p.price * 0.004);

  const closingCosts: ClosingCostCategory[] = [
    {
      name: "Loan Origination Fees",
      items: [
        { label: "Origination charge (1%)", amount: Math.round(loanAmount * 0.01), paidBy: "Buyer", negotiable: true },
        { label: "Application fee", amount: 495, paidBy: "Buyer", negotiable: false },
        { label: "Lender credit", amount: -lenderCredits, paidBy: "Lender", negotiable: true },
      ],
    },
    {
      name: "Third-Party Service Fees",
      items: [
        { label: "Appraisal", amount: 625, paidBy: "Buyer", negotiable: false },
        { label: "Credit report", amount: 35, paidBy: "Buyer", negotiable: false },
        { label: "Title — lender's policy", amount: 850, paidBy: "Buyer", negotiable: true },
        { label: "Title — settlement fee", amount: 550, paidBy: "Buyer", negotiable: true },
        { label: "Title — owner's policy", amount: Math.round(p.price * 0.004), paidBy: "Buyer", negotiable: false },
        { label: "Pest inspection", amount: 125, paidBy: "Buyer", negotiable: false },
        { label: "Recording fees", amount: 225, paidBy: "Buyer", negotiable: false },
      ],
    },
    {
      name: "Prepaids",
      items: [
        { label: `Prepaid interest (15 days)`, amount: Math.round(loanAmount * (rate / 100) / 365 * 15), paidBy: "Buyer", negotiable: false },
        { label: "Homeowner's insurance (1 yr)", amount: Math.round(p.price * 0.006), paidBy: "Buyer", negotiable: false },
      ],
    },
    {
      name: "Escrow Setup",
      items: [
        { label: "Property tax escrow (3 mo)", amount: Math.round(p.price * 0.012 / 4), paidBy: "Buyer", negotiable: false },
        { label: "Insurance escrow (3 mo)", amount: Math.round(p.price * 0.006 / 4), paidBy: "Buyer", negotiable: false },
      ],
    },
    {
      name: "Seller Credits",
      items: [
        { label: "Seller closing cost credit", amount: -sellerCredits, paidBy: "Seller", negotiable: true },
        { label: "Inspection repair credit", amount: -4500, paidBy: "Seller", negotiable: true },
      ],
    },
  ];

  const totalBeforeCredits = loanOrigination - lenderCredits + thirdPartyFees + prepaidItems + escrowSetup + otherFees;
  const totalClosingCosts = Math.round(totalBeforeCredits - sellerCredits - 4500);
  const cashToClose = downPayment + totalClosingCosts;

  return {
    property: p,
    loanAmount,
    downPayment,
    downPaymentPct,
    milestones,
    currentDay: simDay,
    rateLock,
    loanEstimateLines,
    respaItems,
    closingCosts,
    totalClosingCosts,
    cashToClose,
    projectedCloseDay: 30,
    cdReceivedDay: 25,
    clearToCloseDay: 25,
    lenderCredits,
    sellerCredits: sellerCredits + 4500,
  };
}
