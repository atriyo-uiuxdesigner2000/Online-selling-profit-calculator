import { ArrowRight } from 'lucide-react';
import { CURRENCIES, PLATFORM_PRESETS, PSEO_SCENARIOS } from '../data/presets';
import { PseoScenario } from '../types/calculator';

interface PseoGridProps {
  activeSlug: string | null;
  onSelectScenario: (scenario: PseoScenario) => void;
}

export function PseoGrid({ activeSlug, onSelectScenario }: PseoGridProps) {
  return (
    <section
      id="templates"
      aria-label="Popular seller calculators"
      className="no-print mt-10"
    >
      <div className="mb-5">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#1F2937] sm:text-2xl">
          Popular Seller Calculators
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Load presets, currencies, and seller FAQs in one click.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PSEO_SCENARIOS.map((scenario) => {
          const isActive = activeSlug === scenario.slug;
          const curr = CURRENCIES[scenario.currency];
          const plat = PLATFORM_PRESETS[scenario.platform];

          return (
            <button
              key={scenario.slug}
              type="button"
              onClick={() => onSelectScenario(scenario)}
              className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                isActive
                  ? 'border-[#0F766E] bg-[#EDF4F0]/70'
                  : 'border-[#E6E4DD] bg-white hover:border-[#0F766E]/50'
              }`}
            >
              <div>
                <div className="text-xs font-medium text-[#6B7280]">
                  {scenario.categoryLabel} · {curr.label}
                </div>
                <h3 className="font-display mt-1.5 text-base font-semibold leading-snug text-[#1F2937] group-hover:text-[#0F766E]">
                  {scenario.cardTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                  {scenario.intro}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#F1EFEA] pt-3 text-xs font-medium text-[#0F766E]">
                <span>
                  {plat.name} · {scenario.mode === 'reverse' ? 'Reverse Pricing' : 'Profit Mode'}
                </span>
                <span className="inline-flex items-center gap-1">
                  {isActive ? 'Loaded' : 'Load Plan'}
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
