import { AlertTriangle, Info } from 'lucide-react';
import { useState } from 'react';
import { CURRENCIES } from '../data/presets';
import { CalculationMode, CalculationResult, Currency } from '../types/calculator';
import { formatCurrency, formatPercent, formatRoas } from '../utils/calculations';

interface ResultsPanelProps {
  currency: Currency;
  mode: CalculationMode;
  result: CalculationResult;
  productName: string;
}

export function ResultsPanel({ currency, mode, result, productName }: ResultsPanelProps) {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const fmt = (n: number, opts?: { showSign?: boolean }) => formatCurrency(n, currency, opts);
  const unitName = currency === 'INR' ? 'Rupee' : currency === 'USD' ? 'Dollar' : 'Pound';
  const feeTaxLabel = currency === 'GBP' ? 'VAT' : 'GST';

  if (!result.isValid) {
    return (
      <section
        id="results-panel"
        aria-label="Calculation results"
        className="rounded-2xl border border-[#F59E0B]/40 bg-[#FEF3C7]/60 p-6"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#92400E]">
              Check Your Pricing Inputs
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#78350F]">
              {result.errorMessage}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const isLoss = result.netProfit < 0;
  const isLowMargin = result.warningLevel === 'low-margin';

  // Compute SVG stacked bar geometry (600px viewBox width)
  const svgWidth = 600;
  const activeSegments = result.segments.filter((s) => s.pctOfPrice > 0.2);
  const totalPct = activeSegments.reduce((sum, s) => sum + s.pctOfPrice, 0) || 100;

  let currentX = 0;
  const barRects = activeSegments.map((seg, idx) => {
    const normalizedWidth =
      idx === activeSegments.length - 1
        ? Math.max(0, svgWidth - currentX)
        : Math.round((seg.pctOfPrice / totalPct) * svgWidth * 10) / 10;
    const rect = {
      ...seg,
      x: currentX,
      width: normalizedWidth,
    };
    currentX += normalizedWidth;
    return rect;
  });

  const activeHoverSeg =
    hoveredSegment ? result.segments.find((s) => s.id === hoveredSegment) : null;

  return (
    <div id="results-panel" className="space-y-5 lg:sticky lg:top-24">
      {/* Hero Result Card (Soft Sage Surface) */}
      <section
        aria-label="Profit summary"
        className="print-break-avoid rounded-2xl border border-[#CFE0D6] bg-[#EDF4F0] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-[#4B5563]">
            {productName.trim() || 'Your Product'} · Per Delivered Order
          </span>
          <span className="text-xs text-[#4B5563] tabular-nums">
            {mode === 'reverse' ? 'Target Profit Mode' : `Selling at ${fmt(result.effectiveSellingPrice)}`}
          </span>
        </div>

        {/* Primary Hero Figures */}
        {mode === 'reverse' ? (
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#D1E2D8] pb-5">
            <div>
              <div className="text-sm font-medium text-[#374151]">Required Selling Price</div>
              <div className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0F766E] tabular-nums sm:text-4xl">
                {fmt(result.effectiveSellingPrice)}
              </div>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-sm font-medium text-[#374151]">Net Profit / Order</div>
              <div className="font-mono mt-1 text-xl font-semibold text-[#1F2937] tabular-nums">
                {fmt(result.netProfit)} ({formatPercent(result.netMarginPct)})
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-[#D1E2D8] pb-5">
            <div>
              <div className="text-sm font-medium text-[#374151]">
                {isLoss ? 'Net Loss per Order' : 'Real Net Profit per Order'}
              </div>
              <div
                className={`font-display mt-1 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                  isLoss ? 'text-[#B45309]' : 'text-[#0F766E]'
                }`}
              >
                {fmt(result.netProfit)}
              </div>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-sm font-medium text-[#374151]">Net Margin</div>
              <div
                className={`font-mono mt-1 text-2xl font-semibold tabular-nums ${
                  isLoss ? 'text-[#B45309]' : 'text-[#1F2937]'
                }`}
              >
                {formatPercent(result.netMarginPct)}
              </div>
            </div>
          </div>
        )}

        {/* Secondary KPI Row */}
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <div>
            <div className="text-xs text-[#4B5563]">ROI on Capital</div>
            <div className="font-mono mt-0.5 text-base font-semibold text-[#1F2937] tabular-nums">
              {formatPercent(result.roiPct)}
            </div>
          </div>

          <div>
            <div className="text-xs text-[#4B5563]">Expected Bank Settlement</div>
            <div className="font-mono mt-0.5 text-base font-semibold text-[#1F2937] tabular-nums">
              {fmt(result.expectedBankSettlement)}
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <div className="text-xs text-[#4B5563]">Break-Even ROAS</div>
            <div className="font-mono mt-0.5 text-base font-semibold text-[#1F2937] tabular-nums">
              {formatRoas(result.breakEvenRoas)}
            </div>
          </div>
        </div>

        {/* Friendly Inline Warning for Negative Profit or <10% Margin */}
        {result.warningMessage && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#D97706]/30 bg-[#FEF3C7]/85 px-3.5 py-3 text-xs leading-relaxed text-[#92400E]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
            <div>
              <span className="font-semibold">
                {isLoss ? 'Unprofitable SKU: ' : isLowMargin ? 'Low Margin Buffer: ' : ''}
              </span>
              {result.warningMessage}
            </div>
          </div>
        )}
      </section>

      {/* Pure Responsive SVG Cost Breakdown */}
      <section
        aria-label="Cost breakdown visual"
        className="print-break-avoid rounded-2xl border border-[#E6E4DD] bg-white p-5 sm:p-6"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-[#1F2937]">
            Where Every {unitName} Goes
          </h2>
          <span className="font-mono text-sm font-medium text-[#4B5563] tabular-nums">
            {fmt(result.effectiveSellingPrice)}
          </span>
        </div>

        {/* Pure SVG Horizontal Stacked Bar */}
        <div className="mt-4">
          <svg
            viewBox="0 0 600 28"
            className="h-7 w-full overflow-hidden rounded-lg bg-[#F3F1EC]"
            role="img"
            aria-label={`Cost breakdown chart for ${CURRENCIES[currency].code}`}
          >
            <defs>
              <clipPath id="netmargin-bar-clip">
                <rect x="0" y="0" width="600" height="28" rx="7" ry="7" />
              </clipPath>
            </defs>
            <g clipPath="url(#netmargin-bar-clip)">
              {barRects.map((rect) => {
                const isDimmed = hoveredSegment !== null && hoveredSegment !== rect.id;
                return (
                  <rect
                    key={rect.id}
                    x={rect.x}
                    y={0}
                    width={rect.width}
                    height={28}
                    fill={rect.color}
                    opacity={isDimmed ? 0.35 : 1}
                    className="cursor-pointer transition-opacity duration-150"
                    onMouseEnter={() => setHoveredSegment(rect.id)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    onClick={() =>
                      setHoveredSegment((prev) => (prev === rect.id ? null : rect.id))
                    }
                  >
                    <title>
                      {rect.label}: {fmt(rect.amount)} ({formatPercent(rect.pctOfPrice)})
                    </title>
                  </rect>
                );
              })}
            </g>
          </svg>

          {/* Interactive Hover Readout */}
          <div className="mt-2 flex min-h-[20px] items-center justify-between text-xs text-[#6B7280]">
            {activeHoverSeg ? (
              <span className="font-medium text-[#1F2937] tabular-nums">
                {activeHoverSeg.label}: {fmt(activeHoverSeg.amount)} (
                {formatPercent(activeHoverSeg.pctOfPrice)})
              </span>
            ) : (
              <span>Hover or tap a segment or row to inspect</span>
            )}
          </div>
        </div>

        {/* Interactive Breakdown Rows */}
        <div className="mt-3 divide-y divide-[#F1EFEA] border-t border-[#F1EFEA]">
          {result.segments.map((seg) => {
            const isHighlighted = hoveredSegment === seg.id;
            const isNegativeProfitRow = seg.id === 'profit' && isLoss;
            return (
              <button
                key={seg.id}
                type="button"
                onMouseEnter={() => setHoveredSegment(seg.id)}
                onMouseLeave={() => setHoveredSegment(null)}
                onClick={() =>
                  setHoveredSegment((prev) => (prev === seg.id ? null : seg.id))
                }
                className={`flex w-full cursor-pointer items-center justify-between gap-3 py-2.5 text-left text-sm transition-colors ${
                  isHighlighted ? 'bg-[#F8F7F4] px-2 -mx-2 rounded-lg' : ''
                }`}
              >
                <span className="flex items-center gap-2.5 text-[#374151]">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span>{seg.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
                  <span
                    className={`font-medium ${
                      isNegativeProfitRow ? 'text-[#B45309]' : 'text-[#1F2937]'
                    }`}
                  >
                    {isNegativeProfitRow ? `-${fmt(seg.amount)}` : fmt(seg.amount)}
                  </span>
                  <span className="w-12 text-right text-xs text-[#6B7280]">
                    {isNegativeProfitRow
                      ? formatPercent(result.netMarginPct)
                      : formatPercent(seg.pctOfPrice)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Exact Fee Sub-details */}
        <div className="mt-4 rounded-xl bg-[#FAF9F6] px-3.5 py-3 text-xs text-[#4B5563]">
          <div className="flex items-start gap-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
            <div className="space-y-1 tabular-nums">
              <div>
                Commission ({fmt(result.commissionFee)}) + Closing ({fmt(result.fixedClosingFee)}) + Fee {feeTaxLabel} ({fmt(result.gstOnPlatformFees)}) ={' '}
                <span className="font-medium text-[#1F2937]">
                  {fmt(result.totalPlatformAndGstFees)}
                </span>
              </div>
              <div>
                Delivery ({fmt(result.deliveryLogisticsCost)}) + RTO Buffer ({fmt(result.rtoLossBuffer)}) ={' '}
                <span className="font-medium text-[#1F2937]">
                  {fmt(result.totalShippingAndRto)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
