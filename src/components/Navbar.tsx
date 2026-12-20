import { Calculator, Check, Copy, Printer } from 'lucide-react';

interface NavbarProps {
  copied: boolean;
  onCopySummary: () => void;
  onPrintPdf: () => void;
}

export function Navbar({ copied, onCopySummary, onPrintPdf }: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border border-[#E6E4DD]/95 bg-white/90 px-3.5 py-2 shadow-xs backdrop-blur-md sm:gap-4 sm:px-5 lg:gap-6 lg:px-6">
        <a
          href="#calculator"
          className="font-display flex min-w-0 items-center gap-2 font-bold tracking-tight text-[#1F2937] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-white"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="truncate text-sm sm:text-base md:text-sm lg:text-base">
            Online selling profit calculator
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center font-medium text-[#4B5563] md:flex md:gap-3.5 md:text-xs lg:gap-5 lg:text-sm"
        >
          <a
            href="#calculator"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E] hover:underline hover:underline-offset-4"
          >
            Calculator
          </a>
          <a
            href="#compare-platforms"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E] hover:underline hover:underline-offset-4"
          >
            Compare Platforms
          </a>
          <a
            href="#faq"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E] hover:underline hover:underline-offset-4"
          >
            FAQ
          </a>
          <a
            href="#templates"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#0F766E] hover:underline hover:underline-offset-4"
          >
            Templates
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onCopySummary}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#D8D5CD] bg-[#FAF9F6] px-3.5 py-2 text-xs font-medium text-[#1F2937] whitespace-nowrap transition-colors hover:bg-[#F3F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] sm:px-4 lg:text-sm"
            aria-label="Copy profit summary to clipboard"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span className="text-[#0F766E]">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                <span className="sm:hidden md:inline lg:hidden">Copy</span>
                <span className="hidden sm:inline md:hidden lg:inline">Copy Summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#0F766E] px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap transition-colors hover:bg-[#0D655E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] sm:px-4 lg:px-5 lg:text-sm"
            aria-label="Print or save profit plan as PDF"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span className="sm:hidden md:inline lg:hidden">PDF</span>
            <span className="hidden sm:inline md:hidden lg:inline">Print / Save as PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
}
