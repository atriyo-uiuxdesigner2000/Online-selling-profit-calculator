import { ArrowUpRight, Trash2 } from 'lucide-react';
import { PLATFORM_PRESETS } from '../data/presets';
import { SavedSnapshot } from '../types/calculator';
import { formatCurrency, formatPercent } from '../utils/calculations';

interface SavedSnapshotsProps {
  snapshots: SavedSnapshot[];
  onLoadSnapshot: (snapshot: SavedSnapshot) => void;
  onRemoveSnapshot: (id: string) => void;
  onClearAll: () => void;
}

export function SavedSnapshots({
  snapshots,
  onLoadSnapshot,
  onRemoveSnapshot,
  onClearAll,
}: SavedSnapshotsProps) {
  if (snapshots.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Saved product snapshots"
      className="no-print mt-8 rounded-2xl border border-[#E6E4DD] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold text-[#1F2937]">
            Saved Product Snapshots
          </h2>
          <p className="text-xs text-[#6B7280]">
            Compare up to 5 products locally in your browser. Click any item to reload it.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearAll}
          className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6B7280] transition-colors hover:bg-[#F3F1EC] hover:text-[#1F2937]"
        >
          Clear All
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {snapshots.map((snap) => {
          const isProfit = snap.netProfit >= 0;
          return (
            <div
              key={snap.id}
              className="flex flex-col justify-between rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5 transition-colors hover:border-[#0F766E]/45"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onLoadSnapshot(snap)}
                    className="group flex min-w-0 cursor-pointer items-center gap-1 text-left"
                    title="Load this snapshot into the calculator"
                  >
                    <span className="truncate text-sm font-semibold text-[#1F2937] group-hover:text-[#0F766E]">
                      {snap.productName || 'Untitled SKU'}
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF] group-hover:text-[#0F766E]"
                      aria-hidden="true"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveSnapshot(snap.id)}
                    aria-label={`Remove ${snap.productName}`}
                    className="shrink-0 cursor-pointer rounded p-1 text-[#9CA3AF] transition-colors hover:bg-white hover:text-[#B45309]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-1 text-xs text-[#6B7280]">
                  {PLATFORM_PRESETS[snap.platform].name} ·{' '}
                  {formatCurrency(snap.sellingPrice, snap.currency)}
                </div>
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-[#E6E4DD] pt-2.5 font-mono tabular-nums">
                <span
                  className={`text-sm font-semibold ${
                    isProfit ? 'text-[#0F766E]' : 'text-[#B45309]'
                  }`}
                >
                  {formatCurrency(snap.netProfit, snap.currency)}
                </span>
                <span className="text-xs text-[#4B5563]">
                  {formatPercent(snap.netMarginPct)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
