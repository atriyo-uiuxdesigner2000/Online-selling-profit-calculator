import { CURRENCIES, PLATFORM_ORDER, PLATFORM_PRESETS } from '../data/presets';
import {
  CalculationMode,
  CalculationResult,
  CalculatorInputs,
  CostBreakdownSegment,
  Currency,
  PlatformComparisonItem,
} from '../types/calculator';

const sanitizeNonNegative = (value: number): number => {
  if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
  return Math.max(0, value);
};

export function formatCurrency(
  amount: number,
  currency: Currency,
  options?: { forceDecimals?: boolean; showSign?: boolean }
): string {
  const cfg = CURRENCIES[currency];
  const safe = Number.isFinite(amount) ? amount : 0;
  const absVal = Math.abs(safe);
  const useDecimals =
    options?.forceDecimals ??
    (currency === 'USD' ||
      currency === 'GBP' ||
      (absVal > 0 && absVal < 10 && absVal % 1 !== 0));
  const formatted = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: useDecimals ? 2 : 0,
    maximumFractionDigits: useDecimals ? 2 : 0,
  }).format(absVal);

  const sign = safe < 0 ? '-' : options?.showSign && safe > 0 ? '+' : '';
  return `${sign}${cfg.symbol}${formatted}`;
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value) || Number.isNaN(value)) return '0.0%';
  return `${value.toFixed(decimals)}%`;
}

export function formatRoas(value: number | null): string {
  if (value === null || !Number.isFinite(value) || value <= 0) return 'N/A';
  return `${value.toFixed(2)}x`;
}

export function computeRtoLossBuffer(
  shippingCost: number,
  packagingCost: number,
  rtoRatePct: number
): number {
  const r = Math.min(0.35, Math.max(0, rtoRatePct / 100));
  if (r <= 0) return 0;
  // Per failed COD order: forward shipping + reverse shipping + packaging waste
  const lossPerFailedOrder = 2 * shippingCost + packagingCost;
  // Amortized across delivered orders: r / (1 - r) failed orders per 1 delivered order
  return (r / (1 - r)) * lossPerFailedOrder;
}

export function getTaxConfig(currency: Currency): {
  label: 'VAT' | 'GST';
  feeTaxRate: number;
  feeTaxPctLabel: string;
} {
  if (currency === 'GBP') {
    return { label: 'VAT', feeTaxRate: 0.2, feeTaxPctLabel: '20%' };
  }
  return { label: 'GST', feeTaxRate: 0.18, feeTaxPctLabel: '18%' };
}

export function computeSellingPriceForTargetProfit(
  inputs: CalculatorInputs,
  currency: Currency = 'INR'
): {
  valid: boolean;
  sellingPrice: number;
  errorMessage?: string;
} {
  const targetProfit = sanitizeNonNegative(inputs.targetProfit);
  const cogs = sanitizeNonNegative(inputs.cogs);
  const packagingCost = sanitizeNonNegative(inputs.packagingCost);
  const shippingCost = sanitizeNonNegative(inputs.shippingCost);
  const commissionPct = Math.min(99, sanitizeNonNegative(inputs.commissionPct));
  const fixedFee = sanitizeNonNegative(inputs.fixedFee);
  const adSpend = sanitizeNonNegative(inputs.adSpend);
  const productGstPct = Math.min(99, sanitizeNonNegative(inputs.productGstPct));

  const { label: taxLabel, feeTaxRate } = getTaxConfig(currency);
  const feeGstMultiplier = inputs.gstOnFeesEnabled ? 1 + feeTaxRate : 1.0;
  const variableFeeRate =
    (commissionPct / 100) * feeGstMultiplier +
    (productGstPct > 0 ? productGstPct / (100 + productGstPct) : 0);

  if (variableFeeRate >= 0.95) {
    return {
      valid: false,
      sellingPrice: 0,
      errorMessage: `Combined commission, fee ${taxLabel}, and product ${taxLabel} exceed 95% of selling price. Lower commission or tax rates to find a viable selling price.`,
    };
  }

  const rtoLossBuffer = computeRtoLossBuffer(shippingCost, packagingCost, inputs.rtoRate);
  const fixedCosts =
    cogs +
    packagingCost +
    shippingCost +
    rtoLossBuffer +
    adSpend +
    fixedFee * feeGstMultiplier;

  const sellingPrice = (fixedCosts + targetProfit) / (1 - variableFeeRate);

  if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
    return {
      valid: false,
      sellingPrice: 0,
      errorMessage: 'Enter positive product costs or target profit to compute a valid selling price.',
    };
  }

  return {
    valid: true,
    sellingPrice,
  };
}

export function calculateMetrics(
  inputs: CalculatorInputs,
  mode: CalculationMode,
  currency: Currency = 'INR'
): CalculationResult {
  const cogs = sanitizeNonNegative(inputs.cogs);
  const packagingCost = sanitizeNonNegative(inputs.packagingCost);
  const shippingCost = sanitizeNonNegative(inputs.shippingCost);
  const commissionPct = Math.min(99, sanitizeNonNegative(inputs.commissionPct));
  const fixedFee = sanitizeNonNegative(inputs.fixedFee);
  const adSpend = sanitizeNonNegative(inputs.adSpend);
  const productGstPct = Math.min(99, sanitizeNonNegative(inputs.productGstPct));
  const { label: taxLabel, feeTaxRate } = getTaxConfig(currency);

  let effectiveSellingPrice = sanitizeNonNegative(inputs.sellingPrice);

  if (mode === 'reverse') {
    const reverse = computeSellingPriceForTargetProfit(inputs, currency);
    if (!reverse.valid) {
      return {
        isValid: false,
        errorMessage: reverse.errorMessage,
        effectiveSellingPrice: 0,
        commissionFee: 0,
        fixedClosingFee: 0,
        gstOnPlatformFees: 0,
        totalPlatformAndGstFees: 0,
        productGstAmount: 0,
        deliveryLogisticsCost: shippingCost + packagingCost,
        rtoLossBuffer: 0,
        totalShippingAndRto: shippingCost + packagingCost,
        adSpend,
        cogs,
        packagingCost,
        expectedBankSettlement: 0,
        netProfit: 0,
        netMarginPct: 0,
        roiPct: 0,
        breakEvenRoas: null,
        totalDeductions: 0,
        warningLevel: 'loss',
        warningMessage: reverse.errorMessage,
        segments: [],
      };
    }
    effectiveSellingPrice = reverse.sellingPrice;
  }

  if (effectiveSellingPrice <= 0) {
    return {
      isValid: false,
      errorMessage: 'Enter a Selling Price greater than zero to see your profit breakdown.',
      effectiveSellingPrice: 0,
      commissionFee: 0,
      fixedClosingFee: fixedFee,
      gstOnPlatformFees: 0,
      totalPlatformAndGstFees: 0,
      productGstAmount: 0,
      deliveryLogisticsCost: shippingCost + packagingCost,
      rtoLossBuffer: 0,
      totalShippingAndRto: shippingCost + packagingCost,
      adSpend,
      cogs,
      packagingCost,
      expectedBankSettlement: 0,
      netProfit: 0,
      netMarginPct: 0,
      roiPct: 0,
      breakEvenRoas: null,
      totalDeductions: 0,
      warningLevel: 'loss',
      warningMessage: 'Selling price must be above zero.',
      segments: [],
    };
  }

  const commissionFee = effectiveSellingPrice * (commissionPct / 100);
  const fixedClosingFee = fixedFee;
  const basePlatformFees = commissionFee + fixedClosingFee;
  const gstOnPlatformFees = inputs.gstOnFeesEnabled ? basePlatformFees * feeTaxRate : 0;
  const totalPlatformAndGstFees = basePlatformFees + gstOnPlatformFees;

  const productGstAmount =
    productGstPct > 0
      ? effectiveSellingPrice * (productGstPct / (100 + productGstPct))
      : 0;

  const rtoLossBuffer = computeRtoLossBuffer(shippingCost, packagingCost, inputs.rtoRate);
  const deliveryLogisticsCost = shippingCost + packagingCost;
  const totalShippingAndRto = deliveryLogisticsCost + rtoLossBuffer;

  const totalDeductions =
    cogs +
    totalPlatformAndGstFees +
    productGstAmount +
    totalShippingAndRto +
    adSpend;

  const netProfit = effectiveSellingPrice - totalDeductions;
  const netMarginPct = (netProfit / effectiveSellingPrice) * 100;

  const investedCapital = cogs + totalShippingAndRto + adSpend;
  const roiPct = investedCapital > 0 ? (netProfit / investedCapital) * 100 : 0;

  const profitBeforeAds = netProfit + adSpend;
  const breakEvenRoas =
    profitBeforeAds > 0 ? effectiveSellingPrice / profitBeforeAds : null;

  // Expected bank settlement: Selling price minus marketplace fees, fee GST, and shipping/RTO logistics
  const expectedBankSettlement =
    effectiveSellingPrice - totalPlatformAndGstFees - shippingCost - rtoLossBuffer;

  let warningLevel: 'none' | 'low-margin' | 'loss' = 'none';
  let warningMessage: string | undefined;

  if (netProfit < 0) {
    warningLevel = 'loss';
    warningMessage =
      'You are currently losing money on each delivered order. Increase your selling price, lower ad spend, or reduce RTO returns.';
  } else if (netMarginPct < 10) {
    warningLevel = 'low-margin';
    warningMessage =
      'Thin margin under 10%. A small rise in ad CPC or COD return rate could turn this SKU unprofitable.';
  }

  const feesAndTaxesCombined = totalPlatformAndGstFees + productGstAmount;
  const positiveProfit = Math.max(0, netProfit);
  const denominator =
    netProfit >= 0
      ? effectiveSellingPrice
      : cogs + feesAndTaxesCombined + totalShippingAndRto + adSpend;

  const safePct = (val: number) => (denominator > 0 ? (val / denominator) * 100 : 0);

  const segments: CostBreakdownSegment[] = [
    {
      id: 'cogs',
      label: 'Product Cost (COGS)',
      amount: cogs,
      pctOfPrice: safePct(cogs),
      color: '#475569',
    },
    {
      id: 'fees',
      label:
        inputs.productGstPct > 0
          ? `Platform, Fee ${taxLabel} & Product ${taxLabel}`
          : `Platform & Fee ${taxLabel}`,
      amount: feesAndTaxesCombined,
      pctOfPrice: safePct(feesAndTaxesCombined),
      color: '#0D9488',
    },
    {
      id: 'logistics',
      label: 'Shipping, Packaging & RTO',
      amount: totalShippingAndRto,
      pctOfPrice: safePct(totalShippingAndRto),
      color: '#D97706',
    },
    {
      id: 'ads',
      label: 'Ad Spend (PPC / Meta)',
      amount: adSpend,
      pctOfPrice: safePct(adSpend),
      color: '#7C3AED',
    },
    {
      id: 'profit',
      label: netProfit >= 0 ? 'Your Net Profit' : 'Net Loss per Order',
      amount: netProfit >= 0 ? positiveProfit : Math.abs(netProfit),
      pctOfPrice: netProfit >= 0 ? safePct(positiveProfit) : 0,
      color: netProfit >= 0 ? '#0F766E' : '#C2410C',
    },
  ];

  return {
    isValid: true,
    effectiveSellingPrice,
    commissionFee,
    fixedClosingFee,
    gstOnPlatformFees,
    totalPlatformAndGstFees,
    productGstAmount,
    deliveryLogisticsCost,
    rtoLossBuffer,
    totalShippingAndRto,
    adSpend,
    cogs,
    packagingCost,
    expectedBankSettlement,
    netProfit,
    netMarginPct,
    roiPct,
    breakEvenRoas,
    totalDeductions,
    warningLevel,
    warningMessage,
    segments,
  };
}

export function computePlatformComparison(
  inputs: CalculatorInputs,
  currency: Currency,
  activeSellingPrice: number
): PlatformComparisonItem[] {
  const referencePrice = Math.max(0, activeSellingPrice);

  const items: PlatformComparisonItem[] = PLATFORM_ORDER.map((platformId) => {
    const preset = PLATFORM_PRESETS[platformId];
    const presetFees = preset.byCurrency[currency];

    const platformInputs: CalculatorInputs = {
      ...inputs,
      sellingPrice: referencePrice,
      commissionPct: presetFees.commissionPct,
      fixedFee: presetFees.fixedFee,
      shippingCost: presetFees.shippingCost,
    };

    const result = calculateMetrics(platformInputs, 'forward', currency);

    return {
      platformId,
      platformName: preset.name,
      commissionPct: presetFees.commissionPct,
      fixedFee: presetFees.fixedFee,
      sellingPrice: referencePrice,
      totalPlatformAndGstFees: result.totalPlatformAndGstFees,
      totalShippingAndRto: result.totalShippingAndRto,
      expectedBankSettlement: result.expectedBankSettlement,
      netProfit: result.netProfit,
      netMarginPct: result.netMarginPct,
      isBest: false,
    };
  });

  if (items.length > 0 && referencePrice > 0) {
    let bestIndex = 0;
    for (let i = 1; i < items.length; i++) {
      if (items[i].netProfit > items[bestIndex].netProfit) {
        bestIndex = i;
      }
    }
    items[bestIndex].isBest = true;
  }

  return items;
}

export function generateTextSummary(
  inputs: CalculatorInputs,
  result: CalculationResult,
  currency: Currency,
  platformName: string,
  mode: CalculationMode
): string {
  const fmt = (n: number) => formatCurrency(n, currency);
  const { label: taxLabel } = getTaxConfig(currency);
  const lines = [
    `NetMargin Profit Summary — ${inputs.productName || 'Untitled Product'}`,
    `Platform: ${platformName} | Mode: ${mode === 'forward' ? 'Profit Check' : 'Reverse Selling Price'}`,
    `--------------------------------------------------`,
    `Selling Price:          ${fmt(result.effectiveSellingPrice)}`,
    `Product Cost (COGS):    ${fmt(result.cogs)}`,
    `Packaging & Shipping:   ${fmt(result.deliveryLogisticsCost)}`,
    `RTO Loss Buffer (${inputs.rtoRate}%): ${fmt(result.rtoLossBuffer)}`,
    `Platform + Fee ${taxLabel}:     ${fmt(result.totalPlatformAndGstFees)}`,
    ...(result.productGstAmount > 0
      ? [`Product ${taxLabel} (${inputs.productGstPct}%):     ${fmt(result.productGstAmount)}`]
      : []),
    `Ad Spend per Order:     ${fmt(result.adSpend)}`,
    `--------------------------------------------------`,
    `Real Net Profit:        ${fmt(result.netProfit)} (${formatPercent(result.netMarginPct)})`,
    `Return on Investment:   ${formatPercent(result.roiPct)}`,
    `Expected Bank Payout:   ${fmt(result.expectedBankSettlement)}`,
    `Break-Even ROAS:        ${formatRoas(result.breakEvenRoas)}`,
    ``,
    `Calculated locally with NetMargin.`,
  ];
  return lines.join('\n');
}

export function generatePrintableHtml(
  inputs: CalculatorInputs,
  result: CalculationResult,
  currency: Currency,
  platformName: string,
  mode: CalculationMode,
  comparisons: PlatformComparisonItem[]
): string {
  const fmt = (n: number) => formatCurrency(n, currency);
  const { label: taxLabel, feeTaxPctLabel } = getTaxConfig(currency);
  const escapeHtml = (s: string) =>
    s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));

  const comparisonRows = comparisons
    .map(
      (c) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;font-weight:${c.isBest ? '600' : '400'};">
          ${escapeHtml(c.platformName)} ${c.isBest ? '<span style="background:#EDF4F0;color:#0F766E;padding:2px 8px;border-radius:4px;font-size:11px;margin-left:6px;">Highest Profit</span>' : ''}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;font-variant-numeric:tabular-nums;">${c.commissionPct}% + ${fmt(c.fixedFee)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;font-variant-numeric:tabular-nums;">${fmt(c.totalPlatformAndGstFees)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;font-variant-numeric:tabular-nums;">${fmt(c.expectedBankSettlement)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #E5E7EB;text-align:right;font-weight:600;color:${c.netProfit >= 0 ? '#0F766E' : '#B45309'};font-variant-numeric:tabular-nums;">${fmt(c.netProfit)} (${formatPercent(c.netMarginPct)})</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>NetMargin Profit Plan — ${escapeHtml(inputs.productName || 'Product')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #1F2937; margin: 32px auto; max-width: 780px; line-height: 1.5; padding: 0 16px; }
    h1 { font-size: 22px; margin: 0 0 4px; }
    .sub { color: #6B7280; font-size: 13px; margin-bottom: 24px; }
    .hero { background: #EDF4F0; border: 1px solid #D1E2D8; border-radius: 12px; padding: 20px; margin-bottom: 24px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
    .metric-label { font-size: 12px; color: #4B5563; }
    .metric-val { font-size: 24px; font-weight: 700; color: ${result.netProfit >= 0 ? '#0F766E' : '#B45309'}; font-variant-numeric: tabular-nums; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
    th { text-align: left; padding: 10px 12px; background: #F8F7F4; border-bottom: 1px solid #E5E7EB; font-size: 12px; color: #4B5563; }
    .right { text-align: right; }
    .footer { font-size: 12px; color: #6B7280; border-top: 1px solid #E5E7EB; padding-top: 12px; }
  </style>
</head>
<body>
  <h1>NetMargin Profit Plan: ${escapeHtml(inputs.productName || 'Product')}</h1>
  <div class="sub">Platform: ${escapeHtml(platformName)} · Mode: ${mode === 'forward' ? 'Calculate Profit' : 'Find Selling Price'} · Generated on ${new Date().toLocaleDateString()}</div>

  <div class="hero">
    <div>
      <div class="metric-label">Real Net Profit / Order</div>
      <div class="metric-val">${fmt(result.netProfit)}</div>
    </div>
    <div>
      <div class="metric-label">Net Margin</div>
      <div class="metric-val">${formatPercent(result.netMarginPct)}</div>
    </div>
    <div>
      <div class="metric-label">Selling Price</div>
      <div class="metric-val" style="color:#1F2937;">${fmt(result.effectiveSellingPrice)}</div>
    </div>
    <div>
      <div class="metric-label">Break-Even ROAS</div>
      <div class="metric-val" style="color:#1F2937;">${formatRoas(result.breakEvenRoas)}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Cost / Revenue Line</th>
        <th class="right">Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Selling Price</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">${fmt(result.effectiveSellingPrice)}</td></tr>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Product Cost (COGS)</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">-${fmt(result.cogs)}</td></tr>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Packaging &amp; Delivery Shipping</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">-${fmt(result.deliveryLogisticsCost)}</td></tr>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">COD RTO Loss Buffer (${inputs.rtoRate}%)</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">-${fmt(result.rtoLossBuffer)}</td></tr>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Platform Fees + ${feeTaxPctLabel} ${taxLabel}</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">-${fmt(result.totalPlatformAndGstFees)}</td></tr>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Product ${taxLabel} (${inputs.productGstPct}%)</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">-${fmt(result.productGstAmount)}</td></tr>
      <tr><td style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">Ad Spend per Order</td><td class="right" style="padding:8px 12px;border-bottom:1px solid #E5E7EB;">-${fmt(result.adSpend)}</td></tr>
      <tr><td style="padding:10px 12px;font-weight:600;">Expected Bank Settlement</td><td class="right" style="padding:10px 12px;font-weight:600;">${fmt(result.expectedBankSettlement)}</td></tr>
    </tbody>
  </table>

  <table>
    <thead>
      <tr>
        <th>Platform Comparison</th>
        <th class="right">Fee Structure</th>
        <th class="right">Platform + ${taxLabel}</th>
        <th class="right">Bank Settlement</th>
        <th class="right">Net Profit</th>
      </tr>
    </thead>
    <tbody>
      ${comparisonRows}
    </tbody>
  </table>

  <div class="footer">
    Estimates are for business planning purposes only; always verify current marketplace fee slabs in your seller portal. Press Ctrl/Cmd + P to save this page as PDF.
  </div>
</body>
</html>`;
}
