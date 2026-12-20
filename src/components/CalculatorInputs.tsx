import { BookmarkPlus, Pencil, RotateCcw } from 'lucide-react';
import { CURRENCIES, PLATFORM_ORDER, PLATFORM_PRESETS } from '../data/presets';
import { CalculationMode, CalculatorInputs as InputsType, Currency, PlatformId } from '../types/calculator';
import { computeRtoLossBuffer, formatCurrency } from '../utils/calculations';

interface CalculatorInputsProps {
  currency: Currency;
  platform: PlatformId;
  mode: CalculationMode;
  inputs: InputsType;
  snapshotCount: number;
  maxSnapshots: number;
  snapshotFeedback: string | null;
  onCurrencyChange: (currency: Currency) => void;
  onPlatformChange: (platform: PlatformId) => void;
  onModeChange: (mode: CalculationMode) => void;
  onInputChange: <K extends keyof InputsType>(field: K, value: InputsType[K]) => void;
  onSaveSnapshot: () => void;
  onReset: () => void;
}

interface NumericFieldProps {
  id: string;
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  hint?: string;
  highlight?: boolean;
  step?: string;
  onChange: (val: number) => void;
}

function NumericField({
  id,
  label,
  value,
  prefix,
  suffix,
  hint,
  highlight = false,
  step = 'any',
  onChange,
}: NumericFieldProps) {
  const handleNumberInput = (raw: string) => {
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = parseFloat(raw);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      onChange(Math.max(0, parsed));
    }
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#374151]">
        {label}
      </label>
      <div
        className={`flex min-h-[44px] items-center rounded-2xl border bg-white px-3.5 transition-colors focus-within:border-[#0F766E] focus-within:ring-2 focus-within:ring-[#0F766E]/15 ${
          highlight ? 'border-[#0F766E]/45 bg-[#EDF4F0]/35' : 'border-[#D8D5CD]'
        }`}
      >
        {prefix && (
          <span className="mr-1.5 select-none text-sm font-medium text-[#6B7280]">{prefix}</span>
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step={step}
          value={value === 0 ? '' : value}
          placeholder="0"
          onChange={(e) => handleNumberInput(e.target.value)}
          className="w-full bg-transparent py-2 text-base font-medium text-[#1F2937] tabular-nums outline-none placeholder:text-[#9CA3AF]"
        />
        {suffix && (
          <span className="ml-1.5 select-none text-sm font-medium text-[#6B7280]">{suffix}</span>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-[#6B7280]">{hint}</p>}
    </div>
  );
}

export function CalculatorInputs({
  currency,
  platform,
  mode,
  inputs,
  snapshotCount,
  maxSnapshots,
  snapshotFeedback,
  onCurrencyChange,
  onPlatformChange,
  onModeChange,
  onInputChange,
  onSaveSnapshot,
  onReset,
}: CalculatorInputsProps) {
  const cfg = CURRENCIES[currency];
  const rtoBuffer = computeRtoLossBuffer(inputs.shippingCost, inputs.packagingCost, inputs.rtoRate);
  const activePreset = PLATFORM_PRESETS[platform];

  return (
    <section
      aria-label="Calculator inputs"
      className="rounded-3xl border border-[#E6E4DD] bg-white p-5 shadow-xs sm:p-7"
    >
      {/* Top Control Row: Mode Toggle + Currency Switcher */}
      <div className="flex flex-col gap-3 border-b border-[#EFECE6] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Calculation mode"
          className="grid grid-cols-2 rounded-full bg-[#F3F1EC] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'forward'}
            onClick={() => onModeChange('forward')}
            className={`min-h-[40px] cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all ${
              mode === 'forward'
                ? 'bg-white text-[#0F766E] shadow-xs'
                : 'text-[#4B5563] hover:text-[#1F2937]'
            }`}
          >
            Calculate Profit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'reverse'}
            onClick={() => onModeChange('reverse')}
            className={`min-h-[40px] cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-all ${
              mode === 'reverse'
                ? 'bg-white text-[#0F766E] shadow-xs'
                : 'text-[#4B5563] hover:text-[#1F2937]'
            }`}
          >
            Find Selling Price
          </button>
        </div>

        <div
          role="group"
          aria-label="Currency selector"
          className="inline-flex self-start rounded-full bg-[#F3F1EC] p-1 sm:self-auto"
        >
          {(['INR', 'USD', 'GBP'] as Currency[]).map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => onCurrencyChange(curr)}
              className={`min-h-[40px] cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-all ${
                currency === curr
                  ? 'bg-white text-[#1F2937] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              {CURRENCIES[curr].label}
            </button>
          ))}
        </div>
      </div>

      {/* Platform Preset Tabs */}
      <div className="pt-5">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-sm font-medium text-[#374151]">Platform Fee Preset</span>
          <span className="text-xs text-[#6B7280]">
            {activePreset.name} · {activePreset.shortNote}
          </span>
        </div>
        <div
          role="tablist"
          aria-label="Platform preset"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {PLATFORM_ORDER.map((id) => {
            const preset = PLATFORM_PRESETS[id];
            const isActive = platform === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onPlatformChange(id)}
                className={`min-h-[44px] cursor-pointer rounded-full border px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-[#0F766E] bg-[#EDF4F0] text-[#0F766E]'
                    : 'border-[#E6E4DD] bg-[#FAF9F6] text-[#4B5563] hover:border-[#D1CEC5] hover:text-[#1F2937]'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Editable Product Name */}
      <div className="mt-5">
        <label htmlFor="product-name" className="mb-1.5 block text-sm font-medium text-[#374151]">
          Product Name
        </label>
        <div className="flex min-h-[44px] items-center rounded-2xl border border-[#D8D5CD] bg-[#FAF9F6]/60 px-3.5 transition-colors focus-within:border-[#0F766E] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0F766E]/15">
          <input
            id="product-name"
            type="text"
            value={inputs.productName}
            onChange={(e) => onInputChange('productName', e.target.value)}
            placeholder="e.g. Cotton Oversized T-Shirt"
            className="w-full bg-transparent py-2 text-base font-medium text-[#1F2937] outline-none placeholder:text-[#9CA3AF]"
          />
          <Pencil className="ml-2 h-4 w-4 shrink-0 text-[#9CA3AF]" aria-hidden="true" />
        </div>
      </div>

      {/* Core Cost & Fee Fields */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {mode === 'forward' ? (
          <NumericField
            id="selling-price"
            label="Selling Price (Customer Pays)"
            value={inputs.sellingPrice}
            prefix={cfg.symbol}
            highlight
            onChange={(val) => onInputChange('sellingPrice', val)}
          />
        ) : (
          <NumericField
            id="target-profit"
            label="Target Net Profit per Order"
            value={inputs.targetProfit}
            prefix={cfg.symbol}
            highlight
            hint="Computes required selling price"
            onChange={(val) => onInputChange('targetProfit', val)}
          />
        )}

        <NumericField
          id="cogs"
          label="Product Cost (COGS)"
          value={inputs.cogs}
          prefix={cfg.symbol}
          onChange={(val) => onInputChange('cogs', val)}
        />

        <NumericField
          id="packaging-cost"
          label="Packaging Cost"
          value={inputs.packagingCost}
          prefix={cfg.symbol}
          onChange={(val) => onInputChange('packagingCost', val)}
        />

        <NumericField
          id="shipping-cost"
          label="Shipping / Delivery Charge"
          value={inputs.shippingCost}
          prefix={cfg.symbol}
          onChange={(val) => onInputChange('shippingCost', val)}
        />

        <NumericField
          id="commission-pct"
          label="Platform Commission (%)"
          value={inputs.commissionPct}
          suffix="%"
          step="0.1"
          onChange={(val) => onInputChange('commissionPct', Math.min(99, val))}
        />

        <NumericField
          id="fixed-fee"
          label="Fixed / Closing Fee"
          value={inputs.fixedFee}
          prefix={cfg.symbol}
          onChange={(val) => onInputChange('fixedFee', val)}
        />

        <NumericField
          id="ad-spend"
          label="Ad Spend per Order (PPC / Meta)"
          value={inputs.adSpend}
          prefix={cfg.symbol}
          onChange={(val) => onInputChange('adSpend', val)}
        />

        <NumericField
          id="product-gst"
          label={currency === 'GBP' ? 'Product VAT (%)' : 'Product GST / Sales Tax (%)'}
          value={inputs.productGstPct}
          suffix="%"
          step="0.5"
          hint="Included in selling price (0% if exempt)"
          onChange={(val) => onInputChange('productGstPct', Math.min(99, val))}
        />
      </div>

      {/* RTO Rate Slider */}
      <div className="mt-6 rounded-2xl border border-[#E6E4DD] bg-[#FAF9F6] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="rto-slider" className="text-sm font-medium text-[#1F2937]">
            Return / RTO Rate (%)
          </label>
          <div className="flex items-center gap-2 text-sm tabular-nums">
            <span className="font-mono font-semibold text-[#0F766E]">{inputs.rtoRate}%</span>
            <span aria-hidden="true" className="text-[#9CA3AF]">·</span>
            <span className="text-xs text-[#4B5563]">
              +{formatCurrency(rtoBuffer, currency)} loss buffer / order
            </span>
          </div>
        </div>

        <input
          id="rto-slider"
          type="range"
          min="0"
          max="35"
          step="1"
          value={inputs.rtoRate}
          onChange={(e) => onInputChange('rtoRate', Number(e.target.value))}
          className="netmargin-slider mt-3 w-full"
        />

        <div className="mt-1.5 flex justify-between text-xs text-[#6B7280] tabular-nums">
          <span>0% (Prepaid)</span>
          <span>15% (Typical COD)</span>
          <span>35% (High Risk)</span>
        </div>
        <p className="mt-2 text-xs text-[#6B7280]">
          Covers return shipping &amp; packaging waste
        </p>
      </div>

      {/* Platform Fee Tax Toggle (18% GST or 20% UK VAT) */}
      <div className="mt-4 flex min-h-[48px] items-center justify-between gap-4 rounded-2xl border border-[#E6E4DD] px-4 py-3">
        <div>
          <div className="text-sm font-medium text-[#1F2937]">
            {currency === 'GBP' ? '20% VAT on Platform Fees' : '18% GST on Platform Fees'}
          </div>
          <div className="text-xs text-[#6B7280]">
            {currency === 'GBP'
              ? '20% UK VAT on marketplace fees'
              : '18% tax on marketplace fees'}
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={inputs.gstOnFeesEnabled}
          aria-label={
            currency === 'GBP'
              ? 'Toggle 20% VAT on Platform Fees'
              : 'Toggle 18% GST on Platform Fees'
          }
          onClick={() => onInputChange('gstOnFeesEnabled', !inputs.gstOnFeesEnabled)}
          className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
            inputs.gstOnFeesEnabled ? 'bg-[#0F766E]' : 'bg-[#D1D5DB]'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
              inputs.gstOnFeesEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Action Footer: Save Snapshot + Reset */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE6] pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onSaveSnapshot}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#0F766E]/30 bg-[#EDF4F0] px-4.5 py-2 text-sm font-medium text-[#0F766E] whitespace-nowrap transition-colors hover:bg-[#DFECE5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            <span>+ Save Snapshot ({snapshotCount}/{maxSnapshots})</span>
          </button>
          {snapshotFeedback && (
            <span className="text-xs font-medium text-[#0F766E]">{snapshotFeedback}</span>
          )}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-[#6B7280] whitespace-nowrap transition-colors hover:bg-[#F3F1EC] hover:text-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </section>
  );
}
