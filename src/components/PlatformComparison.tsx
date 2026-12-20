import { PLATFORM_PRESETS } from '../data/presets';
import { Currency, PlatformComparisonItem, PlatformId } from '../types/calculator';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface PlatformComparisonProps {
  currency: Currency;
  activePlatform: PlatformId;
  items: PlatformComparisonItem[];
  sellingPrice: number;
  onSelectPlatform: (platform: PlatformId) => void;
}

export function PlatformComparison({
  currency,
  activePlatform,
  items,
  sellingPrice,
  onSelectPlatform,
}: PlatformComparisonProps) {
  const fmt = (n: number) => formatCurrency(n, currency);

  return (
    <section
      id="compare-platforms"
      aria-label="4-Platform side-by-side comparison"
      className="print-break-avoid mt-10"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#1F2937] sm:text-2xl">
            4-Platform Side-by-Side Comparison
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Compare net profit at your current price. Click any card to switch.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const isCurrent = item.platformId === activePlatform;
          const isProfit = item.netProfit >= 0;
          const preset = PLATFORM_PRESETS[item.platformId];

          return (
            <button
              key={item.platformId}
              type="button"
              onClick={() => onSelectPlatform(item.platformId)}
              className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                item.isBest
                  ? 'border-[#0F766E]/45 bg-[#EDF4F0]/75 hover:border-[#0F766E]'
                  : isCurrent
                  ? 'border-[#1F2937]/35 bg-white hover:border-[#0F766E]/50'
                  : 'border-[#E6E4DD] bg-white hover:border-[#C9C5BA]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold text-[#1F2937]">
                    {item.platformName}
                  </span>
                  {item.isBest && (
                    <span className="shrink-0 rounded-md bg-[#0F766E] px-2.5 py-0.5 text-xs font-medium text-white whitespace-nowrap">
                      Highest Profit
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {preset.shortNote} {isCurrent ? '· Selected' : ''}
                </p>

                <div className="mt-4 border-t border-[#E6E4DD]/80 pt-3.5">
                  <div className="text-xs text-[#6B7280]">Estimated Net Profit</div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-2 font-mono tabular-nums">
                    <span
                      className={`text-xl font-bold ${
                        isProfit ? 'text-[#0F766E]' : 'text-[#B45309]'
                      }`}
                    >
                      {fmt(item.netProfit)}
                    </span>
                    <span className="text-xs font-medium text-[#4B5563]">
                      {formatPercent(item.netMarginPct)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-[#E6E4DD]/80 pt-3 text-xs tabular-nums">
                <div className="flex justify-between gap-2 text-[#4B5563]">
                  <span>Commission + Fixed</span>
                  <span className="font-mono font-medium text-[#1F2937]">
                    {item.commissionPct}% + {fmt(item.fixedFee)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 text-[#4B5563]">
                  <span>Platform &amp; {currency === 'GBP' ? 'VAT' : 'GST'} Fees</span>
                  <span className="font-mono font-medium text-[#1F2937]">
                    {fmt(item.totalPlatformAndGstFees)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 text-[#4B5563]">
                  <span>Bank Settlement</span>
                  <span className="font-mono font-medium text-[#1F2937]">
                    {fmt(item.expectedBankSettlement)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
