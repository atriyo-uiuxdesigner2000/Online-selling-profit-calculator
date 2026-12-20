import { FaqItem } from '../types/calculator';

interface FaqSectionProps {
  faqs: FaqItem[];
  scenarioLabel?: string;
}

export function FaqSection({ faqs, scenarioLabel }: FaqSectionProps) {
  return (
    <section id="faq" aria-label="Common seller questions" className="print-break-avoid mt-10">
      <div className="mb-5">
        <h2 className="font-display text-xl font-semibold tracking-tight text-[#1F2937] sm:text-2xl">
          Common Seller Questions (FAQ)
        </h2>
        {scenarioLabel && (
          <p className="mt-1 text-sm text-[#6B7280]">
            Guidance tailored to {scenarioLabel}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {faqs.map((faq) => (
          <article
            key={faq.question}
            className="rounded-2xl border border-[#E6E4DD] bg-white p-5"
          >
            <h3 className="font-display text-base font-semibold leading-snug text-[#1F2937]">
              {faq.question}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4B5563]">{faq.answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
