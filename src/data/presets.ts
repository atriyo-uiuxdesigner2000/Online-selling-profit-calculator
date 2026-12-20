import { Currency, CalculatorInputs, FaqItem, PlatformId, PseoScenario } from '../types/calculator';

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  label: string;
  locale: string;
  defaultGstOnFees: boolean;
  decimals: number;
}

export const CURRENCIES: Record<Currency, CurrencyConfig> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    label: '₹ INR',
    locale: 'en-IN',
    defaultGstOnFees: true,
    decimals: 0,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    label: '$ USD',
    locale: 'en-US',
    defaultGstOnFees: false,
    decimals: 2,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    label: '£ GBP',
    locale: 'en-GB',
    defaultGstOnFees: true,
    decimals: 2,
  },
};

export interface PlatformPreset {
  id: PlatformId;
  name: string;
  shortNote: string;
  byCurrency: Record<
    Currency,
    {
      commissionPct: number;
      fixedFee: number;
      shippingCost: number;
    }
  >;
}

export const PLATFORM_PRESETS: Record<PlatformId, PlatformPreset> = {
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    shortNote: 'Referral + closing fee',
    byCurrency: {
      INR: { commissionPct: 14, fixedFee: 25, shippingCost: 68 },
      USD: { commissionPct: 15, fixedFee: 3.9, shippingCost: 1.5 },
      GBP: { commissionPct: 15, fixedFee: 2.5, shippingCost: 2.6 },
    },
  },
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    shortNote: 'Commission + collection fee',
    byCurrency: {
      INR: { commissionPct: 13, fixedFee: 22, shippingCost: 65 },
      USD: { commissionPct: 13, fixedFee: 0.5, shippingCost: 4.5 },
      GBP: { commissionPct: 13, fixedFee: 0.5, shippingCost: 3.5 },
    },
  },
  meesho: {
    id: 'meesho',
    name: 'Meesho',
    shortNote: '0% marketplace commission',
    byCurrency: {
      INR: { commissionPct: 0, fixedFee: 0, shippingCost: 72 },
      USD: { commissionPct: 0, fixedFee: 0, shippingCost: 5.0 },
      GBP: { commissionPct: 0, fixedFee: 0, shippingCost: 3.8 },
    },
  },
  shopify: {
    id: 'shopify',
    name: 'Shopify',
    shortNote: '~2% gateway fee + self-ship',
    byCurrency: {
      INR: { commissionPct: 2, fixedFee: 0, shippingCost: 75 },
      USD: { commissionPct: 2.9, fixedFee: 0.3, shippingCost: 5.5 },
      GBP: { commissionPct: 1.5, fixedFee: 0.25, shippingCost: 3.45 },
    },
  },
};

export const PLATFORM_ORDER: PlatformId[] = ['amazon', 'flipkart', 'meesho', 'shopify'];

export const DEFAULT_INPUTS_BY_CURRENCY: Record<Currency, CalculatorInputs> = {
  INR: {
    productName: 'Cotton Oversized T-Shirt',
    sellingPrice: 799,
    targetProfit: 150,
    cogs: 260,
    packagingCost: 18,
    shippingCost: 68,
    commissionPct: 14,
    fixedFee: 25,
    adSpend: 65,
    rtoRate: 12,
    gstOnFeesEnabled: true,
    productGstPct: 5,
  },
  USD: {
    productName: 'Stainless Insulated Tumbler',
    sellingPrice: 29.99,
    targetProfit: 7.5,
    cogs: 6.8,
    packagingCost: 0.9,
    shippingCost: 1.5,
    commissionPct: 15,
    fixedFee: 3.9,
    adSpend: 4.5,
    rtoRate: 3,
    gstOnFeesEnabled: false,
    productGstPct: 0,
  },
  GBP: {
    productName: 'Insulated Travel Flask',
    sellingPrice: 29.99,
    targetProfit: 5.5,
    cogs: 5.8,
    packagingCost: 0.5,
    shippingCost: 2.6,
    commissionPct: 15,
    fixedFee: 2.5,
    adSpend: 2.5,
    rtoRate: 3,
    gstOnFeesEnabled: true,
    productGstPct: 20,
  },
};

export const DEFAULT_HERO = {
  h1: 'E-Commerce Profit Margin & Fee Calculator',
  intro:
    'Calculate true net profit, marketplace fees, tax, and RTO loss—or reverse-calculate your selling price.',
};

export const GENERAL_SELLER_FAQS: FaqItem[] = [
  {
    question: 'Why does RTO rate hurt profit more than expected?',
    answer:
      'Failed COD orders waste forward shipping, reverse shipping, and packaging. Those losses are absorbed by your delivered orders.',
  },
  {
    question: 'How is Break-Even ROAS calculated here?',
    answer:
      'Break-Even ROAS is Selling Price divided by pre-ad profit per order. Ads running below this ROAS lose money per sale.',
  },
  {
    question: 'Should I turn on 18% GST on Platform Fees?',
    answer:
      'Yes for Amazon India, Flipkart, and Meesho, which add 18% GST on seller fees. International sellers can toggle it off.',
  },
];

export const PSEO_SCENARIOS: PseoScenario[] = [
  {
    slug: 'amazon-india-seller-fee-calculator',
    cardTitle: 'Amazon India Seller Fee & Profit Calculator',
    categoryLabel: 'India · Marketplace',
    h1: 'Amazon India Seller Fee & Profit Calculator',
    intro:
      'Estimate Amazon.in referral fees, closing fees, Easy Ship charges, and 18% seller service GST.',
    currency: 'INR',
    platform: 'amazon',
    mode: 'forward',
    inputs: {
      productName: 'Cotton Oversized T-Shirt',
      sellingPrice: 799,
      targetProfit: 160,
      cogs: 260,
      packagingCost: 18,
      shippingCost: 68,
      commissionPct: 14,
      fixedFee: 25,
      adSpend: 65,
      rtoRate: 12,
      gstOnFeesEnabled: true,
      productGstPct: 5,
    },
    faqs: [
      {
        question: 'What fees does Amazon India deduct from my payout?',
        answer:
          'Amazon.in deducts a 5%–18% referral fee, slab-based closing fee, Easy Ship/FBA shipping, and 18% GST on all service fees.',
      },
      {
        question: 'Can I claim input tax credit on Amazon 18% fee GST?',
        answer:
          'GST-registered sellers can claim ITC on Amazon invoices against output GST, though it still lowers immediate cash settlement per order.',
      },
      {
        question: 'What is a healthy net margin for Amazon India sellers?',
        answer:
          'Target 15%–22% net margin before scaling so PPC cost spikes and COD returns do not erase your cash flow.',
      },
    ],
  },
  {
    slug: 'meesho-zero-commission-calculator',
    cardTitle: 'Meesho Zero-Commission Profit Calculator',
    categoryLabel: 'India · 0% Commission',
    h1: 'Meesho Zero-Commission Profit Calculator',
    intro:
      'Calculate Meesho profits with 0% commission while factoring in COD return rates and shipping.',
    currency: 'INR',
    platform: 'meesho',
    mode: 'forward',
    inputs: {
      productName: 'Printed Rayon Kurti Set',
      sellingPrice: 499,
      targetProfit: 95,
      cogs: 235,
      packagingCost: 15,
      shippingCost: 72,
      commissionPct: 0,
      fixedFee: 0,
      adSpend: 25,
      rtoRate: 18,
      gstOnFeesEnabled: true,
      productGstPct: 5,
    },
    faqs: [
      {
        question: 'If Meesho charges 0% commission, why do sellers still lose money?',
        answer:
          'High COD return rates (15%–25% in budget categories) add reverse shipping penalties and wasted packaging onto every delivered order.',
      },
      {
        question: 'How should I price a ₹499 product for Meesho?',
        answer:
          'Switch to Find Selling Price mode with your exact RTO % and COGS so payouts cover both product cost and return buffers.',
      },
      {
        question: 'Does Meesho charge GST when commission is 0%?',
        answer:
          'Commission stays ₹0, so fee GST applies only to chargeable shipping or ad services billed by the marketplace.',
      },
    ],
  },
  {
    slug: 'flipkart-seller-margin-calculator',
    cardTitle: 'Flipkart Seller Margin & Commission Calculator',
    categoryLabel: 'India · Marketplace',
    h1: 'Flipkart Seller Margin & Commission Calculator',
    intro:
      'Model Flipkart commission, fixed collection fees, national shipping, and 18% GST side by side.',
    currency: 'INR',
    platform: 'flipkart',
    mode: 'forward',
    inputs: {
      productName: 'Non-Stick Ceramic Frying Pan',
      sellingPrice: 899,
      targetProfit: 180,
      cogs: 360,
      packagingCost: 24,
      shippingCost: 65,
      commissionPct: 13,
      fixedFee: 22,
      adSpend: 55,
      rtoRate: 10,
      gstOnFeesEnabled: true,
      productGstPct: 12,
    },
    faqs: [
      {
        question: 'What is Flipkart fixed & collection fee?',
        answer:
          'Flipkart charges a tier-based fixed fee plus a payment collection fee (~2% or flat slab) on top of category commission.',
      },
      {
        question: 'How does shipping zone affect Flipkart net profit?',
        answer:
          'National shipping costs noticeably more than local zones, so using your blended average shipping keeps profit forecasts accurate.',
      },
      {
        question: 'Should I run Flipkart PLA ads on low-margin SKUs?',
        answer:
          'Check Break-Even ROAS first. If it exceeds 5x, improve organic conversion before scaling paid PLA campaigns.',
      },
    ],
  },
  {
    slug: 'shopify-dropshipping-roas-calculator',
    cardTitle: 'Shopify Dropshipping Margin & Break-Even ROAS',
    categoryLabel: 'D2C · Paid Ads',
    h1: 'Shopify Dropshipping Margin & Break-Even ROAS',
    intro:
      'Plan Shopify D2C margins with ~2% gateway fees, Meta ad spend, and Break-Even ROAS.',
    currency: 'INR',
    platform: 'shopify',
    mode: 'forward',
    inputs: {
      productName: 'Minimalist Desk Organizer',
      sellingPrice: 1299,
      targetProfit: 280,
      cogs: 390,
      packagingCost: 28,
      shippingCost: 75,
      commissionPct: 2,
      fixedFee: 0,
      adSpend: 240,
      rtoRate: 14,
      gstOnFeesEnabled: true,
      productGstPct: 18,
    },
    faqs: [
      {
        question: 'Why does Shopify show much lower platform fees than Amazon?',
        answer:
          'Shopify skips 12%–18% marketplace commissions and charges ~2%–2.9% gateway fees, shifting your main cost to Meta or Google Ads.',
      },
      {
        question: 'How do I use Break-Even ROAS for Meta Ads?',
        answer:
          'Any campaign beating your Break-Even ROAS generates net profit after COGS, shipping, RTO buffer, and payment gateway fees.',
      },
      {
        question: 'How does COD verification help D2C Shopify margins?',
        answer:
          'Cutting COD RTO from 20% to 10% via OTP or prepaid discounts often adds more profit than a 5% supplier cost cut.',
      },
    ],
  },
  {
    slug: 'cod-rto-loss-impact-calculator',
    cardTitle: 'COD & RTO Loss Impact Calculator (India)',
    categoryLabel: 'Logistics · Risk',
    h1: 'COD & RTO Loss Impact Calculator (India)',
    intro:
      'Measure real COD RTO losses across forward shipping, reverse courier charges, and wasted packaging.',
    currency: 'INR',
    platform: 'shopify',
    mode: 'forward',
    inputs: {
      productName: 'Herbal Hair Growth Serum',
      sellingPrice: 649,
      targetProfit: 140,
      cogs: 145,
      packagingCost: 20,
      shippingCost: 78,
      commissionPct: 2,
      fixedFee: 0,
      adSpend: 130,
      rtoRate: 24,
      gstOnFeesEnabled: true,
      productGstPct: 18,
    },
    faqs: [
      {
        question: 'How does NetMargin compute the per-order RTO loss buffer?',
        answer:
          'Each failed COD order wastes forward shipping, reverse shipping, and packaging. That total loss is divided across delivered orders.',
      },
      {
        question: 'At what RTO rate does a ₹649 COD product turn unprofitable?',
        answer:
          'Slide Return / RTO Rate between 10% and 35% to see your margin drop in real time and spot your break-even ceiling.',
      },
      {
        question: 'What is the fastest way to lower RTO losses?',
        answer:
          'Offer a ₹30–₹50 prepaid UPI discount at checkout and verify high-risk COD orders via WhatsApp before dispatch.',
      },
    ],
  },
  {
    slug: 'clothing-fashion-margin-planner',
    cardTitle: 'Clothing & Fashion E-Commerce Margin Planner',
    categoryLabel: 'Apparel · Reverse Price',
    h1: 'Clothing & Fashion E-Commerce Margin Planner',
    intro:
      'Reverse-price apparel under 5% GST slabs while protecting margins against fashion returns.',
    currency: 'INR',
    platform: 'amazon',
    mode: 'reverse',
    inputs: {
      productName: 'Heavyweight 240GSM Hoodie',
      sellingPrice: 1499,
      targetProfit: 275,
      cogs: 520,
      packagingCost: 25,
      shippingCost: 82,
      commissionPct: 15,
      fixedFee: 30,
      adSpend: 110,
      rtoRate: 16,
      gstOnFeesEnabled: true,
      productGstPct: 5,
    },
    faqs: [
      {
        question: 'Why does apparel have higher RTO and return rates?',
        answer:
          'Sizing issues and impulse COD orders drive 14%–22% returns, making an upfront RTO buffer essential before setting retail prices.',
      },
      {
        question: 'How does Reverse Pricing mode help fashion brands?',
        answer:
          'Enter your target profit per unit and NetMargin calculates your minimum selling price after commission, fee GST, and 5% apparel GST.',
      },
      {
        question: 'When does apparel GST change from 5% to 12%?',
        answer:
          'Keep Product GST % matched to your HSN slab so post-tax margin estimates stay accurate across price tiers.',
      },
    ],
  },
  {
    slug: 'electronics-gadgets-fee-calculator',
    cardTitle: 'Electronics & Gadgets Low-Margin Fee Calculator',
    categoryLabel: 'Electronics · High AOV',
    h1: 'Electronics & Gadgets Low-Margin Fee Calculator',
    intro:
      'Protect tight gadget margins where 18% GST and marketplace closing fees cut into profit.',
    currency: 'INR',
    platform: 'flipkart',
    mode: 'forward',
    inputs: {
      productName: 'TWS Wireless Earbuds',
      sellingPrice: 1299,
      targetProfit: 150,
      cogs: 610,
      packagingCost: 22,
      shippingCost: 65,
      commissionPct: 9,
      fixedFee: 35,
      adSpend: 80,
      rtoRate: 8,
      gstOnFeesEnabled: true,
      productGstPct: 18,
    },
    faqs: [
      {
        question: 'Why do electronics sellers have lower percentage margins?',
        answer:
          'Higher product costs and 18% output GST leave tight room for ads and warranty replacements even with 8%–10% commission.',
      },
      {
        question: 'Is Flipkart or Amazon better for budget electronics?',
        answer:
          'Check the 4-Platform Comparison grid—small commission differences on gadgets often shift payout by ₹40–₹90 per unit.',
      },
      {
        question: 'Should I include warranty replacement reserves in COGS?',
        answer:
          'Yes. Adding a 2%–3% defect reserve into Product Cost (COGS) produces a safer net profit forecast.',
      },
    ],
  },
  {
    slug: 'uk-amazon-shopify-vat-calculator',
    cardTitle: 'UK Amazon FBA & Shopify VAT Margin Calculator (£)',
    categoryLabel: 'UK · VAT',
    h1: 'UK Amazon FBA & Shopify VAT Margin Calculator (£)',
    intro:
      'Calculate UK margins in £ GBP after 20% VAT, Amazon FBA fees, and Royal Mail shipping.',
    currency: 'GBP',
    platform: 'amazon',
    mode: 'forward',
    inputs: {
      productName: 'Insulated Travel Flask',
      sellingPrice: 29.99,
      targetProfit: 5.5,
      cogs: 5.8,
      packagingCost: 0.5,
      shippingCost: 2.6,
      commissionPct: 15,
      fixedFee: 2.5,
      adSpend: 2.5,
      rtoRate: 3,
      gstOnFeesEnabled: true,
      productGstPct: 20,
    },
    faqs: [
      {
        question: 'How does 20% UK VAT affect my selling price and net profit?',
        answer:
          'UK retail prices are VAT-inclusive, so 1/6th goes to HMRC output VAT. Set Product VAT to 0% if below the UK threshold.',
      },
      {
        question: 'Should UK sellers enable 20% VAT on Platform Fees?',
        answer:
          'Non-VAT-registered sellers pay 20% VAT on fees. VAT-registered UK businesses reclaim input VAT or use Reverse Charge and can toggle it off.',
      },
      {
        question: 'How do Amazon UK FBA and Shopify Payments UK fees compare?',
        answer:
          'Amazon UK charges ~15% referral plus FBA pick-and-pack fees, while Shopify Payments UK charges ~1.5% + £0.25 plus courier shipping.',
      },
    ],
  },
  {
    slug: 'us-amazon-fba-profit-estimator',
    cardTitle: 'US Amazon FBA Profit & Margin Estimator ($)',
    categoryLabel: 'USA · FBA',
    h1: 'US Amazon FBA Profit & Margin Estimator ($)',
    intro:
      'Model US Amazon FBA unit economics in USD with 15% referral, fulfillment, and PPC costs.',
    currency: 'USD',
    platform: 'amazon',
    mode: 'forward',
    inputs: {
      productName: 'Stainless Insulated Tumbler',
      sellingPrice: 29.99,
      targetProfit: 7.5,
      cogs: 6.8,
      packagingCost: 0.9,
      shippingCost: 1.5,
      commissionPct: 15,
      fixedFee: 3.9,
      adSpend: 4.5,
      rtoRate: 3,
      gstOnFeesEnabled: false,
      productGstPct: 0,
    },
    faqs: [
      {
        question: 'Where do I enter the Amazon FBA fulfillment fee?',
        answer:
          'Enter your FBA pick-and-pack fee in Fixed / Closing Fee (e.g. $3.90) and inbound freight-to-FBA per unit in Shipping Cost.',
      },
      {
        question: 'Why is 18% GST on Platform Fees turned off for US sellers?',
        answer:
          'US Amazon FBA fees do not carry Indian 18% GST, so fee tax turns off automatically when switching to $ USD.',
      },
      {
        question: 'What target net margin should US FBA private-label brands aim for?',
        answer:
          'Healthy FBA brands target 20%–30% net margin after PPC spend to absorb storage fees, returns, and seasonal ad costs.',
      },
    ],
  },
];
