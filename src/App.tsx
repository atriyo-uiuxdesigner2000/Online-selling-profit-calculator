import { useEffect, useMemo, useState } from 'react';
import { AdSlot } from './components/AdSlot';
import { CalculatorInputs } from './components/CalculatorInputs';
import { FaqSection } from './components/FaqSection';
import { FooterAndModals, LegalModalType } from './components/FooterAndModals';
import { Navbar } from './components/Navbar';
import { PlatformComparison } from './components/PlatformComparison';
import { PseoGrid } from './components/PseoGrid';
import { ResultsPanel } from './components/ResultsPanel';
import { SavedSnapshots } from './components/SavedSnapshots';
import {
  CURRENCIES,
  DEFAULT_HERO,
  DEFAULT_INPUTS_BY_CURRENCY,
  GENERAL_SELLER_FAQS,
  PLATFORM_PRESETS,
  PSEO_SCENARIOS,
} from './data/presets';
import {
  CalculationMode,
  CalculatorInputs as InputsType,
  Currency,
  PlatformId,
  PseoScenario,
  SavedSnapshot,
} from './types/calculator';
import {
  calculateMetrics,
  computePlatformComparison,
  generatePrintableHtml,
  generateTextSummary,
} from './utils/calculations';

const STORAGE_STATE_KEY = 'netmargin_calculator_state_v1';
const STORAGE_SNAPSHOTS_KEY = 'netmargin_saved_snapshots_v1';
const MAX_SNAPSHOTS = 5;

interface PersistedState {
  currency: Currency;
  platform: PlatformId;
  mode: CalculationMode;
  inputs: InputsType;
  activeSlug: string | null;
}

function getInitialPlanSlug(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('plan');
  } catch {
    return null;
  }
}

function loadInitialState(): PersistedState {
  const urlSlug = getInitialPlanSlug();
  if (urlSlug) {
    const matched = PSEO_SCENARIOS.find((s) => s.slug === urlSlug);
    if (matched) {
      return {
        currency: matched.currency,
        platform: matched.platform,
        mode: matched.mode,
        inputs: { ...matched.inputs },
        activeSlug: matched.slug,
      };
    }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        parsed.currency &&
        parsed.platform &&
        parsed.mode &&
        parsed.inputs &&
        CURRENCIES[parsed.currency] &&
        PLATFORM_PRESETS[parsed.platform]
      ) {
        return {
          currency: parsed.currency,
          platform: parsed.platform,
          mode: parsed.mode,
          inputs: {
            ...DEFAULT_INPUTS_BY_CURRENCY[parsed.currency],
            ...parsed.inputs,
          },
          activeSlug: parsed.activeSlug ?? null,
        };
      }
    }
  } catch {
    // Ignore localStorage access failures
  }

  return {
    currency: 'INR',
    platform: 'amazon',
    mode: 'forward',
    inputs: { ...DEFAULT_INPUTS_BY_CURRENCY.INR },
    activeSlug: null,
  };
}

function loadInitialSnapshots(): SavedSnapshot[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_SNAPSHOTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is SavedSnapshot => Boolean(item && CURRENCIES[item.currency as Currency]))
      .slice(0, MAX_SNAPSHOTS);
  } catch {
    return [];
  }
}

export default function App() {
  const initialState = useMemo(() => loadInitialState(), []);

  const [currency, setCurrency] = useState<Currency>(initialState.currency);
  const [platform, setPlatform] = useState<PlatformId>(initialState.platform);
  const [mode, setMode] = useState<CalculationMode>(initialState.mode);
  const [inputs, setInputs] = useState<InputsType>(initialState.inputs);
  const [activeSlug, setActiveSlug] = useState<string | null>(initialState.activeSlug);

  const [snapshots, setSnapshots] = useState<SavedSnapshot[]>(() => loadInitialSnapshots());
  const [snapshotFeedback, setSnapshotFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<LegalModalType>(null);

  const activeScenario = useMemo(
    () => (activeSlug ? PSEO_SCENARIOS.find((s) => s.slug === activeSlug) ?? null : null),
    [activeSlug]
  );

  // Persist active state in localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = { currency, platform, mode, inputs, activeSlug };
      window.localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(payload));
    } catch {
      // Safe fallback when storage is unavailable
    }
  }, [currency, platform, mode, inputs, activeSlug]);

  // Persist snapshots in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SNAPSHOTS_KEY, JSON.stringify(snapshots));
    } catch {
      // Safe fallback
    }
  }, [snapshots]);

  // Sync document title with active pSEO plan
  useEffect(() => {
    if (activeScenario) {
      document.title = `${activeScenario.h1} – NetMargin`;
    } else {
      document.title = 'NetMargin – E-Commerce Profit Margin & Fee Calculator';
    }
  }, [activeScenario]);

  const result = useMemo(() => calculateMetrics(inputs, mode, currency), [inputs, mode, currency]);

  const comparisonSellingPrice = result.isValid
    ? result.effectiveSellingPrice
    : Math.max(0, inputs.sellingPrice);

  const platformComparisons = useMemo(
    () => computePlatformComparison(inputs, currency, comparisonSellingPrice),
    [inputs, currency, comparisonSellingPrice]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handleCurrencyChange = (nextCurrency: Currency) => {
    if (nextCurrency === currency) return;
    const baseDefaults = DEFAULT_INPUTS_BY_CURRENCY[nextCurrency];
    const presetFees = PLATFORM_PRESETS[platform].byCurrency[nextCurrency];

    setCurrency(nextCurrency);
    setInputs({
      ...baseDefaults,
      commissionPct: presetFees.commissionPct,
      fixedFee: presetFees.fixedFee,
      shippingCost: presetFees.shippingCost,
      gstOnFeesEnabled: CURRENCIES[nextCurrency].defaultGstOnFees,
    });
  };

  const handlePlatformChange = (nextPlatform: PlatformId) => {
    const presetFees = PLATFORM_PRESETS[nextPlatform].byCurrency[currency];
    setPlatform(nextPlatform);
    setInputs((prev) => ({
      ...prev,
      commissionPct: presetFees.commissionPct,
      fixedFee: presetFees.fixedFee,
      shippingCost: presetFees.shippingCost,
    }));
  };

  const handleInputChange = <K extends keyof InputsType>(field: K, value: InputsType[K]) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleReset = () => {
    if (activeScenario) {
      setCurrency(activeScenario.currency);
      setPlatform(activeScenario.platform);
      setMode(activeScenario.mode);
      setInputs({ ...activeScenario.inputs });
    } else {
      const defaults = DEFAULT_INPUTS_BY_CURRENCY[currency];
      const presetFees = PLATFORM_PRESETS[platform].byCurrency[currency];
      setInputs({
        ...defaults,
        commissionPct: presetFees.commissionPct,
        fixedFee: presetFees.fixedFee,
        shippingCost: presetFees.shippingCost,
      });
    }
    showToast('Reset to preset defaults');
  };

  const handleSaveSnapshot = () => {
    if (!result.isValid) {
      setSnapshotFeedback('Enter valid numbers first');
      window.setTimeout(() => setSnapshotFeedback(null), 2200);
      return;
    }

    const newSnap: SavedSnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      productName: inputs.productName.trim() || 'Untitled Product',
      currency,
      platform,
      mode,
      inputs: { ...inputs },
      sellingPrice: result.effectiveSellingPrice,
      netProfit: result.netProfit,
      netMarginPct: result.netMarginPct,
    };

    setSnapshots((prev) => {
      const updated = [newSnap, ...prev].slice(0, MAX_SNAPSHOTS);
      return updated;
    });

    setSnapshotFeedback(
      snapshots.length >= MAX_SNAPSHOTS ? 'Saved (oldest replaced)' : 'Snapshot saved'
    );
    window.setTimeout(() => setSnapshotFeedback(null), 2200);
  };

  const handleLoadSnapshot = (snap: SavedSnapshot) => {
    setCurrency(snap.currency);
    setPlatform(snap.platform);
    setMode(snap.mode);
    setInputs({ ...snap.inputs });
    showToast(`Loaded "${snap.productName}"`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveSnapshot = (id: string) => {
    setSnapshots((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectScenario = (scenario: PseoScenario) => {
    setActiveSlug(scenario.slug);
    setCurrency(scenario.currency);
    setPlatform(scenario.platform);
    setMode(scenario.mode);
    setInputs({ ...scenario.inputs });

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('plan', scenario.slug);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Safe fallback when history API is restricted
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearScenario = () => {
    setActiveSlug(null);
    setCurrency('INR');
    setPlatform('amazon');
    setMode('forward');
    setInputs({ ...DEFAULT_INPUTS_BY_CURRENCY.INR });

    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('plan');
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Safe fallback
    }
  };

  const handleCopySummary = async () => {
    const summary = generateTextSummary(
      inputs,
      result,
      currency,
      PLATFORM_PRESETS[platform].name,
      mode
    );

    let success = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = summary;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      showToast('Copy unavailable in this browser context');
    }
  };

  const downloadPrintableHtmlFallback = () => {
    const html = generatePrintableHtml(
      inputs,
      result,
      currency,
      PLATFORM_PRESETS[platform].name,
      mode,
      platformComparisons
    );
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'netmargin-profit-plan.html';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded printable report (netmargin-profit-plan.html)');
  };

  const handlePrintPdf = () => {
    let beforePrintFired = false;
    const onBeforePrint = () => {
      beforePrintFired = true;
    };

    window.addEventListener('beforeprint', onBeforePrint);
    const start = performance.now();
    let printFailed = false;

    try {
      window.print();
    } catch {
      printFailed = true;
    }

    const elapsed = performance.now() - start;
    window.removeEventListener('beforeprint', onBeforePrint);

    const inIframe = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

    if (printFailed || (inIframe && !beforePrintFired && elapsed < 60)) {
      downloadPrintableHtmlFallback();
    }
  };

  const heroTitle = activeScenario ? activeScenario.h1 : DEFAULT_HERO.h1;
  const heroIntro = activeScenario ? activeScenario.intro : DEFAULT_HERO.intro;
  const activeFaqs = activeScenario ? activeScenario.faqs : GENERAL_SELLER_FAQS;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F8F7F4] text-[#1F2937]">
      <Navbar
        copied={copied}
        onCopySummary={handleCopySummary}
        onPrintPdf={handlePrintPdf}
      />

      {/* Print-only Header */}
      <div className="print-only hidden border-b border-[#E5E7EB] pb-4 mb-6 px-4">
        <div className="font-display text-xl font-bold text-[#1F2937]">
          NetMargin — {inputs.productName || 'Product Profit Plan'}
        </div>
        <div className="mt-1 text-xs text-[#6B7280]">
          Platform: {PLATFORM_PRESETS[platform].name} · Currency: {currency} ·{' '}
          {new Date().toLocaleDateString()}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* Hero Heading */}
        <section
          id="calculator"
          className="mb-6 rounded-3xl border border-[#E6E4DD]/90 bg-white/75 p-5 shadow-xs sm:mb-8 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-medium text-[#0F766E]">
              {activeScenario
                ? `${activeScenario.categoryLabel} · Pre-filled template`
                : 'Zero-API · 100% Local Browser Calculator'}
            </div>
            {activeScenario && (
              <button
                type="button"
                onClick={handleClearScenario}
                className="no-print cursor-pointer text-xs font-medium text-[#6B7280] underline underline-offset-4 hover:text-[#1F2937]"
              >
                Reset to General Calculator
              </button>
            )}
          </div>

          <h1
            className="font-display mt-2 max-w-3xl text-2xl font-bold tracking-tight text-[#1F2937] sm:text-3xl lg:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            {heroTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {heroIntro}
          </p>
        </section>

        {/* Main 2-Column Calculator Split */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <CalculatorInputs
              currency={currency}
              platform={platform}
              mode={mode}
              inputs={inputs}
              snapshotCount={snapshots.length}
              maxSnapshots={MAX_SNAPSHOTS}
              snapshotFeedback={snapshotFeedback}
              onCurrencyChange={handleCurrencyChange}
              onPlatformChange={handlePlatformChange}
              onModeChange={setMode}
              onInputChange={handleInputChange}
              onSaveSnapshot={handleSaveSnapshot}
              onReset={handleReset}
            />
          </div>

          <div className="lg:col-span-5">
            <ResultsPanel
              currency={currency}
              mode={mode}
              result={result}
              productName={inputs.productName}
            />
          </div>
        </div>

        {/* Quick Product Comparison Saver */}
        <SavedSnapshots
          snapshots={snapshots}
          onLoadSnapshot={handleLoadSnapshot}
          onRemoveSnapshot={handleRemoveSnapshot}
          onClearAll={() => setSnapshots([])}
        />

        {/* 4-Platform Side-by-Side Comparison */}
        <PlatformComparison
          currency={currency}
          activePlatform={platform}
          items={platformComparisons}
          sellingPrice={comparisonSellingPrice}
          onSelectPlatform={handlePlatformChange}
        />

        {/* Ad Slot 1: Below 4-Platform Comparison */}
        <AdSlot slotLabel="Ad Space (Responsive)" />

        {/* Common Seller Questions (FAQ) */}
        <FaqSection
          faqs={activeFaqs}
          scenarioLabel={activeScenario?.cardTitle}
        />

        {/* Ad Slot 2: Between FAQ and Popular Seller Calculators */}
        <AdSlot slotLabel="Ad Space (Responsive)" />

        {/* Programmatic SEO Templates Grid */}
        <PseoGrid activeSlug={activeSlug} onSelectScenario={handleSelectScenario} />
      </main>

      <FooterAndModals
        activeModal={activeModal}
        onOpenModal={setActiveModal}
        currency={currency}
        mode={mode}
        result={result}
      />

      {/* Subtle Transient Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 right-4 z-50 rounded-xl border border-[#D1E2D8] bg-[#1F2937] px-4 py-2.5 text-xs font-medium text-white shadow-md lg:bottom-6"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
