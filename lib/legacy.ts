import { Property } from "./properties";

// ── Types ──────────────────────────────────────────────────────────────────

export type TransferStrategy = "Outright Gift" | "GRAT" | "Irrevocable Trust" | "Revocable Living Trust" | "LLC" | "IDGT" | "Stepped-Up Basis at Death";
export type CharitableVehicle = "CRT" | "DAF" | "Conservation Easement" | "Bargain Sale" | "QCD";
export type EntityType = "Individual" | "LLC" | "S-Corp" | "Family LP" | "Land Trust" | "Delaware Statutory Trust";
export type ExitMethod = "Outright Sale" | "Installment Sale" | "1031 Exchange" | "UPREIT" | "Gift/Bequest" | "Conservation Easement";

export interface EstateOverview {
  grossEstateValue: number;         // property + assumed other assets
  propertyFMV: number;
  adjustedCostBasis: number;
  unrealizedGain: number;
  accruedDepreciation: number;
  federalExemption: number;         // 2024: $13.61M
  estimatedEstateTax: number;       // 40% above exemption
  stateLevelExposure: boolean;
  stepUpBasisBenefit: number;       // tax saved by holding to death
  notes: string;
}

export interface TransferOption {
  strategy: TransferStrategy;
  description: string;
  taxSavings: number;
  giftTaxImpact: number;
  estateRemoval: number;            // amount removed from taxable estate
  complexity: "Low" | "Medium" | "High";
  timeHorizon: string;
  requirements: string[];
  bestFor: string;
  risks: string;
}

export interface InstallmentSale {
  salePrice: number;
  downPayment: number;              // pct
  downPaymentAmt: number;
  interestRate: number;
  termYears: number;
  monthlyPayment: number;
  grossProfit: number;
  grossProfitPct: number;          // for installment ratio
  annualTaxablePrincipal: number;
  annualInterestIncome: number;
  totalInterestIncome: number;
  taxDeferralVsOutrightSale: number;
  dealerIncomeTax: number;
  pros: string[];
  cons: string[];
}

export interface CharitableOption {
  vehicle: CharitableVehicle;
  description: string;
  charitableDeduction: number;
  taxSavingsAt37Pct: number;
  incomeStream: number;            // annual if applicable
  termYears: number;
  propertyTransferred: boolean;
  requirements: string[];
  bestFor: string;
}

export interface EntityStructure {
  type: EntityType;
  description: string;
  liabilityProtection: "None" | "Partial" | "Full";
  discountForGifting: number;     // % minority discount
  annualCost: number;
  formationCost: number;
  taxTreatment: string;
  recommended: boolean;
  pros: string[];
  cons: string[];
}

export interface ExitScenario {
  method: ExitMethod;
  netProceeds: number;
  taxOwed: number;
  charityBenefit: number;
  timeToClose: string;
  complexity: "Low" | "Medium" | "High";
  summary: string;
}

export interface LegacyTimeline {
  year: number;
  action: string;
  category: "Estate" | "Tax" | "Transfer" | "Entity" | "Charitable";
  urgency: "Now" | "1-3 Years" | "3-5 Years" | "5+ Years";
  estimatedSavings: number;
}

export interface LegacyReport {
  estateOverview: EstateOverview;
  transferOptions: TransferOption[];
  installmentSale: InstallmentSale;
  charitableOptions: CharitableOption[];
  entityStructures: EntityStructure[];
  exitScenarios: ExitScenario[];
  timeline: LegacyTimeline[];
  topRecommendation: string;
  urgentActions: string[];
  aiInsights: string[];
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function pseudo(p: Property, offset: number): number {
  const s = p.price + offset;
  return ((s * 9301 + 49297) % 233280) / 233280;
}

// ── Engine ───────────────────────────────────────────────────────────────────

function buildEstateOverview(p: Property): EstateOverview {
  const propertyFMV = p.price;
  // assume 20% down, 80% original loan, with 5 yrs appreciation already baked
  const purchasePrice = Math.round(propertyFMV / 1.15);
  const landPct = 0.20;
  const improvementValue = purchasePrice * (1 - landPct);
  const yearsHeld = 7 + Math.round(pseudo(p, 1) * 8);
  const accruedDepreciation = Math.round((improvementValue / 27.5) * yearsHeld);
  const adjustedCostBasis = purchasePrice - accruedDepreciation;
  const unrealizedGain = propertyFMV - adjustedCostBasis;

  // assume other assets = 2× property value
  const otherAssets = Math.round(propertyFMV * (1 + pseudo(p, 2) * 1.5));
  const grossEstateValue = propertyFMV + otherAssets;

  const federalExemption = 13_610_000; // 2024
  const taxableEstate = Math.max(0, grossEstateValue - federalExemption);
  const estimatedEstateTax = Math.round(taxableEstate * 0.40);

  // State estate tax: a few states kick in at $1M–$2M
  const lowThresholdStates = ["OR", "MA", "MN", "RI", "VT", "IL", "MD", "WA"];
  const stateLevelExposure = lowThresholdStates.includes(p.state) && grossEstateValue > 1_500_000;

  // Step-up benefit: heirs skip the capital gains on unrealized gain
  const stepUpBasisBenefit = Math.round(unrealizedGain * 0.238); // 20% LTCG + 3.8% NIIT

  return {
    grossEstateValue,
    propertyFMV,
    adjustedCostBasis,
    unrealizedGain,
    accruedDepreciation,
    federalExemption,
    estimatedEstateTax,
    stateLevelExposure,
    stepUpBasisBenefit,
    notes: yearsHeld + " years assumed holding period · Depreciation calculated at 27.5-year straight-line",
  };
}

function buildTransferOptions(p: Property, estate: EstateOverview): TransferOption[] {
  const fmv = p.price;

  return [
    {
      strategy: "Stepped-Up Basis at Death",
      description: "Hold until death. Heirs inherit at current FMV — all unrealized capital gains and depreciation recapture permanently eliminated.",
      taxSavings: estate.stepUpBasisBenefit + Math.round(estate.accruedDepreciation * 0.25),
      giftTaxImpact: 0,
      estateRemoval: 0,
      complexity: "Low",
      timeHorizon: "At death",
      requirements: ["No lifetime transfer required", "Update deed, will, or revocable trust", "Ensure clear beneficiary chain"],
      bestFor: "Highly appreciated properties with significant depreciation recapture. Simple and powerful.",
      risks: "Full property value included in taxable estate. Estate tax exposure if estate exceeds exemption.",
    },
    {
      strategy: "Revocable Living Trust",
      description: "Transfer property into a revocable trust to avoid probate, maintain control, and simplify multi-state distribution.",
      taxSavings: Math.round(fmv * 0.01), // probate savings ~1% of estate
      giftTaxImpact: 0,
      estateRemoval: 0,
      complexity: "Low",
      timeHorizon: "Now",
      requirements: ["Draft trust agreement with estate attorney", "Re-title deed into trust name", "Update insurance and title"],
      bestFor: "All property owners. Primary benefit is avoiding probate, not tax savings.",
      risks: "Does not reduce estate taxes. Revocable trusts are included in taxable estate.",
    },
    {
      strategy: "LLC",
      description: "Transfer property to a family LLC. Enables gifting of membership interests at a 20–40% minority discount, accelerating estate reduction.",
      taxSavings: Math.round(fmv * 0.25 * 0.40), // 40% estate tax on 25% discount savings
      giftTaxImpact: Math.round(fmv * 0.25 * 0.60 * 0.40 * 0.40), // taxable gift after discount
      estateRemoval: Math.round(fmv * 0.25),
      complexity: "Medium",
      timeHorizon: "1-3 Years",
      requirements: ["Form LLC and transfer deed", "Non-managing members get minority discount", "Annual gift of units up to $18K/recipient", "Legitimate business purpose required"],
      bestFor: "Rental portfolios, multi-property owners, families with multiple children/grandchildren.",
      risks: "IRS scrutiny on discount valuation. Must maintain genuine business operations.",
    },
    {
      strategy: "GRAT",
      description: "Grantor Retained Annuity Trust: transfer property, receive annuity payments back for term, then pass appreciation to heirs estate-tax-free.",
      taxSavings: Math.round(fmv * pseudo(p, 11) * 0.15),
      giftTaxImpact: Math.round(fmv * 0.05), // remainder interest
      estateRemoval: Math.round(fmv * 0.40),
      complexity: "High",
      timeHorizon: "3-5 Years",
      requirements: ["Property must appreciate above 7520 rate to work", "Fixed annuity term (typically 2–5 years)", "Must survive trust term or assets return to estate"],
      bestFor: "Properties expected to appreciate significantly. Works best in low interest rate environment.",
      risks: "Grantor must outlive GRAT term. Rental income must cover annuity payments.",
    },
    {
      strategy: "IDGT",
      description: "Intentionally Defective Grantor Trust: sell property to trust in exchange for installment note. Growth escapes estate; grantor pays income tax (gift to trust).",
      taxSavings: Math.round(estate.unrealizedGain * 0.238 + fmv * 0.20),
      giftTaxImpact: 0,
      estateRemoval: Math.round(fmv * 0.90),
      complexity: "High",
      timeHorizon: "3-5 Years",
      requirements: ["Seed gift of 10% FMV to trust first", "Installment note at AFR rate", "No capital gains on sale to trust (grantor trust rules)", "Grantor pays trust's income taxes — additional wealth transfer"],
      bestFor: "Large estates above exemption. Most aggressive estate-tax removal tool for real estate.",
      risks: "Complex, expensive to set up ($10K–$30K). IRS audit risk. Requires experienced estate attorney.",
    },
    {
      strategy: "Outright Gift",
      description: "Gift property to heirs during lifetime using annual exclusion ($18K/person/year) or lifetime exemption ($13.61M).",
      taxSavings: Math.round(fmv * 0.40 * 0.10), // partial estate tax savings
      giftTaxImpact: Math.max(0, fmv - 18_000),
      estateRemoval: fmv,
      complexity: "Low",
      timeHorizon: "Now",
      requirements: ["File Form 709 if gift exceeds $18K/person", "Uses lifetime exemption for large gifts", "Carryover basis — heirs inherit original cost basis"],
      bestFor: "Properties with low unrealized gain. Useful when estate will clearly exceed exemption.",
      risks: "Heirs inherit carryover basis — no step-up. Capital gains tax due when heirs sell.",
    },
  ];
}

function buildInstallmentSale(p: Property, estate: EstateOverview): InstallmentSale {
  const salePrice = p.price;
  const downPct = 0.20;
  const downPaymentAmt = Math.round(salePrice * downPct);
  const interestRate = 6.5 + pseudo(p, 20) * 2;
  const termYears = 10 + Math.round(pseudo(p, 21) * 5);
  const principal = salePrice - downPaymentAmt;
  const monthlyRate = interestRate / 100 / 12;
  const nPayments = termYears * 12;
  const monthlyPayment = Math.round(principal * (monthlyRate * Math.pow(1 + monthlyRate, nPayments)) / (Math.pow(1 + monthlyRate, nPayments) - 1));

  const grossProfit = Math.max(0, salePrice - estate.adjustedCostBasis);
  const grossProfitPct = grossProfit / salePrice;

  // Annual taxable principal = annual principal receipts × gross profit pct
  const annualPrincipal = Math.round((principal / termYears));
  const annualTaxablePrincipal = Math.round(annualPrincipal * grossProfitPct);
  const totalInterest = monthlyPayment * nPayments - principal;
  const annualInterestIncome = Math.round(totalInterest / termYears);
  const totalInterestIncome = Math.round(totalInterest);

  // Tax if sold outright vs spread over term
  const outrightTax = Math.round(grossProfit * 0.238 + estate.accruedDepreciation * 0.25);
  const installmentTax = Math.round(grossProfit * 0.238); // same total, but deferred
  const taxDeferralVsOutrightSale = Math.round(outrightTax * 0.30); // time value of deferral benefit

  return {
    salePrice,
    downPayment: downPct * 100,
    downPaymentAmt,
    interestRate: Math.round(interestRate * 100) / 100,
    termYears,
    monthlyPayment,
    grossProfit,
    grossProfitPct: Math.round(grossProfitPct * 100) / 100,
    annualTaxablePrincipal,
    annualInterestIncome,
    totalInterestIncome,
    taxDeferralVsOutrightSale,
    dealerIncomeTax: Math.round(grossProfit * 0.238),
    pros: [
      `Spread ${Math.round(grossProfitPct * 100)}% gain over ${termYears} years — stay in lower tax brackets`,
      `Earn ${(interestRate).toFixed(1)}% interest on seller-financed note — passive income stream`,
      "Attract more buyers with seller financing — potential premium on sale price",
      `Time value: deferring $${Math.round(outrightTax / 1000)}K tax today worth ~$${Math.round(taxDeferralVsOutrightSale / 1000)}K at 8% discount rate`,
      "No bank qualification required — close faster",
    ],
    cons: [
      "Buyer default risk — may need to foreclose to reclaim property",
      "Depreciation recapture is still taxable in year 1 (not spread)",
      `Interest income taxed as ordinary income (up to 37%) — less favorable than LTCG`,
      "Less liquid than outright sale",
      "Requires promissory note, deed of trust, and legal documentation",
    ],
  };
}

function buildCharitableOptions(p: Property, estate: EstateOverview): CharitableOption[] {
  const fmv = p.price;
  const gain = estate.unrealizedGain;

  return [
    {
      vehicle: "CRT",
      description: "Charitable Remainder Trust: donate appreciated property, receive income stream for life or term, remainder to charity. Avoid capital gains at transfer.",
      charitableDeduction: Math.round(fmv * 0.30), // present value of remainder
      taxSavingsAt37Pct: Math.round(fmv * 0.30 * 0.37),
      incomeStream: Math.round(fmv * 0.05), // 5% unitrust payout
      termYears: 20,
      propertyTransferred: true,
      requirements: ["Irrevocable transfer to CRT", "5% minimum annual payout", "Must name qualified charity as remainder beneficiary", "CRT sells property — no capital gains at transfer", "Deduction limited to 30% of AGI (5-year carryover)"],
      bestFor: "Highly appreciated investment property. Eliminates capital gains while generating income and charitable deduction.",
    },
    {
      vehicle: "Conservation Easement",
      description: "Donate development rights to a land trust. Receive deduction for difference between unrestricted and restricted FMV.",
      charitableDeduction: Math.round(fmv * (0.20 + pseudo(p, 31) * 0.30)),
      taxSavingsAt37Pct: Math.round(fmv * 0.25 * 0.37),
      incomeStream: 0,
      termYears: 0,
      propertyTransferred: false,
      requirements: ["Rural, agricultural, or open-space land only — unlikely for typical residential/investment", "Qualified appraisal required", "IRS scrutiny is high — must have genuine conservation purpose", "Deduction limited to 50% of AGI (15-year carryover for farmers/ranchers)"],
      bestFor: "Rural land with genuine conservation value. Urban/suburban properties rarely qualify.",
    },
    {
      vehicle: "DAF",
      description: "Donor-Advised Fund: donate appreciated property, take immediate deduction, recommend grants over time. Avoids capital gains.",
      charitableDeduction: fmv,
      taxSavingsAt37Pct: Math.round(fmv * 0.37),
      incomeStream: 0,
      termYears: 0,
      propertyTransferred: true,
      requirements: ["DAF must be able to accept real property (not all do)", "Immediate full-FMV deduction", "No capital gains on transfer", "Deduction limited to 30% of AGI", "Recommend grants to IRS-qualified charities over time"],
      bestFor: "Charitable intent + high income year. Bunching strategy with itemized deductions.",
    },
    {
      vehicle: "Bargain Sale",
      description: "Sell property to a charity below market value. Portion above basis is deductible as a charitable contribution; remaining gain taxed proportionally.",
      charitableDeduction: Math.round(fmv * 0.35),
      taxSavingsAt37Pct: Math.round(fmv * 0.35 * 0.37),
      incomeStream: Math.round(fmv * 0.65), // sale proceeds
      termYears: 0,
      propertyTransferred: true,
      requirements: ["Charity must want the property (limited market)", "Appraisal required for deduction > $5K", "Partial capital gain still recognized on bargain element", "Basis must be allocated between gift/sale portions"],
      bestFor: "When you need some cash but also want a charitable deduction. Hybrid approach.",
    },
  ];
}

function buildEntityStructures(p: Property): EntityStructure[] {
  const fmv = p.price;
  const isRental = (p.capRate ?? 0) > 0 || (p.rentEstimate ?? 0) > 0;

  return [
    {
      type: "Individual",
      description: "Current ownership — no entity. Simple, no cost, but full liability exposure and no gifting discounts.",
      liabilityProtection: "None",
      discountForGifting: 0,
      annualCost: 0,
      formationCost: 0,
      taxTreatment: "Schedule D / Schedule E on personal return",
      recommended: !isRental && fmv < 500_000,
      pros: ["No formation or maintenance cost", "Simple tax reporting", "Easy financing — lenders prefer individual borrowers"],
      cons: ["Full personal liability for slip-and-fall, tenant claims", "No gifting discount available", "Probate required at death unless trust in place"],
    },
    {
      type: "LLC",
      description: "Single-member or multi-member LLC. Liability shield + operating agreement + ability to gift membership interests at minority discount.",
      liabilityProtection: "Full",
      discountForGifting: 25,
      annualCost: 800 + Math.round(pseudo(p, 40) * 400),
      formationCost: 1500 + Math.round(pseudo(p, 41) * 1000),
      taxTreatment: "Disregarded entity (single-member) or pass-through (multi-member). No entity-level tax.",
      recommended: isRental || fmv > 600_000,
      pros: ["Strong liability protection for rental properties", "25% minority discount when gifting units to family", "Flexible operating agreement", "Can convert to family LP later"],
      cons: ["Due-on-sale clause may trigger on transfer", "Annual state fees ($100–$800)", "Some lenders won't finance LLC-owned property", "Modest legal/accounting setup cost"],
    },
    {
      type: "Land Trust",
      description: "Illinois-style land trust holds title; beneficiary retains all rights. Privacy + estate planning flexibility without triggering due-on-sale.",
      liabilityProtection: "Partial",
      discountForGifting: 10,
      annualCost: 500,
      formationCost: 1000,
      taxTreatment: "Grantor trust — transparent for tax purposes",
      recommended: pseudo(p, 42) > 0.7,
      pros: ["Privacy — public records show trust, not your name", "Avoids due-on-sale clause (lender may not notice transfer)", "Easy beneficiary change without recording new deed", "Cheap and simple"],
      cons: ["No real liability protection (beneficiary still liable)", "Not recognized in all states", "Lenders may refuse to finance land trust-held property"],
    },
    {
      type: "Family LP",
      description: "General partner (you, or your LLC) controls. Limited partners (children/heirs) own passive interests at 30–40% minority discount.",
      liabilityProtection: "Full",
      discountForGifting: 35,
      annualCost: 2500,
      formationCost: 5000,
      taxTreatment: "Pass-through K-1. GP retains control; LP interests have no management rights.",
      recommended: fmv > 1_000_000,
      pros: ["Largest minority discount of any structure (35–45%)", "GP retains full control despite owning minority", "Excellent for multi-generational wealth transfer", "Annual gifting of LP units accelerates estate reduction"],
      cons: ["High setup and maintenance cost", "IRS scrutiny — must have legitimate non-tax purpose", "GP has unlimited liability (use LLC as GP)", "Complex annual accounting"],
    },
    {
      type: "Delaware Statutory Trust",
      description: "DST holds property for 1031 exchange replacement. Passive fractional ownership — no management duties.",
      liabilityProtection: "Full",
      discountForGifting: 0,
      annualCost: 0,
      formationCost: 0,
      taxTreatment: "Pass-through. Interest income + depreciation flow to investors via K-1.",
      recommended: fmv > 800_000 && (p.capRate ?? 0) > 0,
      pros: ["Perfect 1031 replacement property for retired investors", "Professional management — no landlord duties", "Diversify into institutional-quality properties", "Dead equity in one property → multiple DSTs"],
      cons: ["No control over property decisions", "7-10 year illiquid hold", "Must be accredited investor", "Fees erode returns"],
    },
  ];
}

function buildExitScenarios(p: Property, estate: EstateOverview, installment: InstallmentSale): ExitScenario[] {
  const fmv = p.price;
  const gain = estate.unrealizedGain;
  const totalTax = Math.round(gain * 0.238 + estate.accruedDepreciation * 0.25);
  const netOutright = fmv - totalTax;

  return [
    {
      method: "Outright Sale",
      netProceeds: netOutright,
      taxOwed: totalTax,
      charityBenefit: 0,
      timeToClose: "30–90 days",
      complexity: "Low",
      summary: `Cleanest exit. Pay $${Math.round(totalTax / 1000)}K in capital gains + recapture tax upfront. Net $${Math.round(netOutright / 1000)}K after tax.`,
    },
    {
      method: "Installment Sale",
      netProceeds: Math.round(fmv + installment.totalInterestIncome),
      taxOwed: Math.round(gain * 0.238 + estate.accruedDepreciation * 0.25),
      charityBenefit: 0,
      timeToClose: "30–60 days",
      complexity: "Medium",
      summary: `Same total tax, but spread over ${installment.termYears} years. Earn ${installment.interestRate.toFixed(1)}% interest on seller note. Time-value benefit ≈ $${Math.round(installment.taxDeferralVsOutrightSale / 1000)}K.`,
    },
    {
      method: "1031 Exchange",
      netProceeds: fmv, // all proceeds reinvested
      taxOwed: 0,
      charityBenefit: 0,
      timeToClose: "45–180 days",
      complexity: "High",
      summary: `Defer 100% of capital gains and recapture ($${Math.round(totalTax / 1000)}K). Must identify replacement property within 45 days, close within 180. Rolls into next property.`,
    },
    {
      method: "Gift/Bequest",
      netProceeds: 0,
      taxOwed: estate.unrealizedGain > 0 ? 0 : 0,
      charityBenefit: 0,
      timeToClose: "Lifetime or at death",
      complexity: "Medium",
      summary: `Heirs receive stepped-up basis at death — eliminating $${Math.round(estate.stepUpBasisBenefit / 1000)}K in capital gains tax. No proceeds, but maximum generational wealth transfer.`,
    },
    {
      method: "Conservation Easement",
      netProceeds: Math.round(fmv * 0.70),
      taxOwed: Math.round(fmv * 0.10),
      charityBenefit: Math.round(fmv * 0.25),
      timeToClose: "6–18 months",
      complexity: "High",
      summary: `Sell development rights to land trust. Receive charitable deduction of ~25% FMV. Retain ownership of property. Only viable for qualifying land.`,
    },
    {
      method: "UPREIT",
      netProceeds: fmv, // OP units = FMV
      taxOwed: 0,
      charityBenefit: 0,
      timeToClose: "60–120 days",
      complexity: "High",
      summary: `Contribute property to REIT's operating partnership. Receive OP units (defer tax). Convert units to REIT shares over time. Estate step-up available at death.`,
    },
  ];
}

function buildTimeline(p: Property, estate: EstateOverview, options: TransferOption[]): LegacyTimeline[] {
  const fmv = p.price;
  const isHighEstate = estate.grossEstateValue > 5_000_000;
  const isRental = (p.capRate ?? 0) > 0;

  const items: LegacyTimeline[] = [
    { year: 0, action: "Draft or update will naming property beneficiaries", category: "Estate", urgency: "Now", estimatedSavings: Math.round(fmv * 0.02) },
    { year: 0, action: "Establish revocable living trust to avoid probate", category: "Estate", urgency: "Now", estimatedSavings: Math.round(fmv * 0.01) },
    { year: 0, action: "Name successor trustee and document property inventory", category: "Estate", urgency: "Now", estimatedSavings: 0 },
    { year: 0, action: "Review and update beneficiary designations", category: "Estate", urgency: "Now", estimatedSavings: 0 },
    { year: 1, action: isRental ? "Transfer property into single-member LLC for liability protection" : "Evaluate LLC formation for asset protection", category: "Entity", urgency: "1-3 Years", estimatedSavings: Math.round(fmv * 0.015) },
    { year: 1, action: "Begin annual gifting program — $18K/person/year per recipient", category: "Transfer", urgency: "1-3 Years", estimatedSavings: Math.round(18_000 * 0.40) },
    { year: 2, action: "Obtain qualified appraisal for current FMV documentation", category: "Tax", urgency: "1-3 Years", estimatedSavings: 5000 },
    { year: 2, action: "Consult estate attorney about trust strategy (IDGT/GRAT if large estate)", category: "Transfer", urgency: isHighEstate ? "Now" : "1-3 Years", estimatedSavings: Math.round(fmv * (isHighEstate ? 0.15 : 0.05)) },
    { year: 3, action: "Evaluate 1031 exchange into DST for passive income transition", category: "Tax", urgency: "3-5 Years", estimatedSavings: Math.round(estate.unrealizedGain * 0.238) },
    { year: 5, action: "Review estate tax exemption — scheduled to sunset to ~$7M in 2026", category: "Estate", urgency: "1-3 Years", estimatedSavings: Math.round(Math.max(0, estate.grossEstateValue - 7_000_000) * 0.40) },
    { year: 5, action: "Consider charitable giving strategy if income spike anticipated", category: "Charitable", urgency: "3-5 Years", estimatedSavings: Math.round(fmv * 0.10) },
    { year: 10, action: "Reassess installment sale option when capital gains rates change", category: "Tax", urgency: "5+ Years", estimatedSavings: Math.round(estate.unrealizedGain * 0.05) },
  ];

  return items.sort((a, b) => a.year - b.year);
}

// ── Main Export ──────────────────────────────────────────────────────────────

export function generateLegacyReport(p: Property): LegacyReport {
  const estateOverview = buildEstateOverview(p);
  const transferOptions = buildTransferOptions(p, estateOverview);
  const installmentSale = buildInstallmentSale(p, estateOverview);
  const charitableOptions = buildCharitableOptions(p, estateOverview);
  const entityStructures = buildEntityStructures(p);
  const exitScenarios = buildExitScenarios(p, estateOverview, installmentSale);
  const timeline = buildTimeline(p, estateOverview, transferOptions);

  const topOption = transferOptions.sort((a, b) => b.estateRemoval - a.estateRemoval)[0];

  const urgentActions = [
    "Draft or update your will immediately — intestate laws rarely match your wishes",
    "Establish a revocable living trust to avoid costly probate",
    estateOverview.grossEstateValue > 5_000_000 ? "CRITICAL: 2026 exemption sunset from $13.6M → ~$7M. Use exemption now with gifting or GRAT." : "Begin annual $18,000/person gifting program to reduce estate over time",
    estateOverview.stateLevelExposure ? `${p.state} has a state estate tax threshold below your estate value — state-level planning needed` : "No state estate tax exposure detected — focus on federal planning",
    (p.capRate ?? 0) > 0 || (p.rentEstimate ?? 0) > 0 ? "Transfer rental property to LLC for liability protection before a tenant incident" : "Obtain umbrella insurance policy for personal liability coverage",
  ];

  const aiInsights = [
    `Step-up basis at death saves your heirs $${Math.round(estateOverview.stepUpBasisBenefit / 1000)}K in capital gains tax — powerful reason to hold`,
    estateOverview.estimatedEstateTax > 0 ? `Estate tax exposure: $${Math.round(estateOverview.estimatedEstateTax / 1000)}K — consider IDGT or GRAT` : "Below federal estate tax exemption — focus on income tax, not estate tax",
    `Installment sale generates $${Math.round(installmentSale.totalInterestIncome / 1000)}K in interest income over ${installmentSale.termYears} years`,
    "2026 exemption sunset is the single biggest estate planning deadline in decades",
  ];

  return {
    estateOverview,
    transferOptions: transferOptions.sort((a, b) => b.taxSavings - a.taxSavings),
    installmentSale,
    charitableOptions,
    entityStructures,
    exitScenarios,
    timeline,
    topRecommendation: topOption.strategy,
    urgentActions,
    aiInsights,
  };
}
