import { Icon } from './Icons.jsx';

export default function FAQItem({ question, answer, category, defaultOpen = false, id }) {
  return (
    <details
      className="group rounded-2xl border border-beige bg-white px-4 py-1 shadow-soft open:shadow-card sm:px-5"
      open={defaultOpen || undefined}
    >
      <summary
        className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-medium text-dark marker:hidden [&::-webkit-details-marker]:hidden"
        aria-label={question}
      >
        <span className="flex-1">
          {category ? (
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-chocolate/70">
              {category}
            </span>
          ) : null}
          <span className="font-heading text-base font-semibold sm:text-lg">{question}</span>
        </span>
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate transition group-open:rotate-180">
          <Icon name="chevronDown" className="h-4 w-4" />
        </span>
      </summary>
      <div id={id} className="pb-4 pr-2 text-sm leading-relaxed text-dark/75">
        {answer}
      </div>
    </details>
  );
}
