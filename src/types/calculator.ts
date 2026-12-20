export type Currency = 'INR' | 'USD' | 'GBP';

export type PlatformId = 'amazon' | 'flipkart' | 'meesho' | 'shopify';

export type CalculationMode = 'forward' | 'reverse';

export interface CalculatorInputs {
  productName: string;
  sellingPrice: number;
  targetProfit: number;
  cogs: number;
  packagingCost: number;
  shippingCost: number;
  commissionPct: number;
  fixedFee: number;
  adSpend: number;
  rtoRate: number;
  gstOnFeesEnabled: boolean;
  productGstPct: number;
}

export interface CostBreakdownSegment {
  id: 'cogs' | 'fees' | 'logistics' | 'ads' | 'profit';
  label: string;
  amount: number;
  pctOfPrice: number;
  color: string;
}

export interface CalculationResult {
  isValid: boolean;
  errorMessage?: string;
  effectiveSellingPrice: number;
  commissionFee: number;
  fixedClosingFee: number;
  gstOnPlatformFees: number;
  totalPlatformAndGstFees: number;
  productGstAmount: number;
  deliveryLogisticsCost: number;
  rtoLossBuffer: number;
  totalShippingAndRto: number;
  adSpend: number;
  cogs: number;
  packagingCost: number;
  expectedBankSettlement: number;
  netProfit: number;
  netMarginPct: number;
  roiPct: number;
  breakEvenRoas: number | null;
  totalDeductions: number;
  warningLevel: 'none' | 'low-margin' | 'loss';
  warningMessage?: string;
  segments: CostBreakdownSegment[];
}

export interface PlatformComparisonItem {
  platformId: PlatformId;
  platformName: string;
  commissionPct: number;
  fixedFee: number;
  sellingPrice: number;
  totalPlatformAndGstFees: number;
  totalShippingAndRto: number;
  expectedBankSettlement: number;
  netProfit: number;
  netMarginPct: number;
  isBest: boolean;
}

export interface SavedSnapshot {
  id: string;
  savedAt: string;
  productName: string;
  currency: Currency;
  platform: PlatformId;
  mode: CalculationMode;
  inputs: CalculatorInputs;
  sellingPrice: number;
  netProfit: number;
  netMarginPct: number;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PseoScenario {
  slug: string;
  cardTitle: string;
  categoryLabel: string;
  h1: string;
  intro: string;
  currency: Currency;
  platform: PlatformId;
  mode: CalculationMode;
  inputs: CalculatorInputs;
  faqs: FaqItem[];
}
