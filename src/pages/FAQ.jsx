import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import FAQItem from '../components/common/FAQItem.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { faqEntries } from '../data/faq.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { ROUTES } from '../utils/constants.js';

export default function FAQ() {
  useDocumentTitle('Frequently Asked Questions');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');

  const categories = useMemo(() => {
    const seen = [];
    faqEntries.forEach((entry) => {
      if (!seen.includes(entry.category)) seen.push(entry.category);
    });
    return ['All', ...seen];
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return faqEntries.filter((entry) => {
      if (category !== 'All' && entry.category !== category) return false;
      if (!term) return true;
      return (
        entry.question.toLowerCase().includes(term) ||
        entry.answer.toLowerCase().includes(term) ||
        entry.category.toLowerCase().includes(term)
      );
    });
  }, [category, query]);

  return (
    <>
      <PageHeader
        title="Frequently Asked Questions"
        subtitle="Quick answers about ordering, delivery, cake customization, payments and your demo account."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'FAQ' },
        ]}
      />

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
            <div className="min-w-0">
              <div className="card p-4 sm:p-5">
                <label htmlFor="faq-search" className="field-label">
                  Search questions
                </label>
                <div className="relative">
                  <Icon
                    name="search"
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dark/40"
                  />
                  <input
                    id="faq-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="e.g. delivery, coupons, password…"
                    className="field-input !pl-10"
                  />
                </div>

                <div
                  className="mt-3 flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter questions by category"
                >
                  {categories.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      aria-pressed={category === item}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        category === item
                          ? 'bg-chocolate text-white'
                          : 'border border-beige bg-cream/60 text-dark/70 hover:border-caramel hover:text-chocolate'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-xs text-dark/70" aria-live="polite">
                Showing {filtered.length} of {faqEntries.length}{' '}
                {faqEntries.length === 1 ? 'question' : 'questions'}
                {category !== 'All' ? ` in ${category}` : ''}
                {query.trim() ? ` matching “${query.trim()}”` : ''}.
              </p>

              {filtered.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-caramel/70 bg-white/70 px-5 py-10 text-center">
                  <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-cream text-chocolate">
                    <Icon name="search" className="h-6 w-6" />
                  </span>
                  <h2 className="mt-3 font-heading text-xl font-semibold text-dark">
                    No questions match your search
                  </h2>
                  <p className="mx-auto mt-1 max-w-md text-sm text-dark/70">
                    Try a different keyword or category, or reach out to our team directly.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setCategory('All');
                      }}
                      className="btn-secondary btn-sm"
                    >
                      Clear search
                    </button>
                    <Link to={ROUTES.CONTACT} className="btn-primary btn-sm">
                      <Icon name="mail" className="h-4 w-4" /> Contact Us
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {filtered.map((entry, index) => (
                    <FAQItem
                      key={entry.id}
                      id={entry.id}
                      category={entry.category}
                      question={entry.question}
                      answer={entry.answer}
                      defaultOpen={index === 0 && !query.trim() && category === 'All'}
                    />
                  ))}
                </div>
              )}
            </div>

            <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className="card p-5 sm:p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream text-chocolate">
                  <Icon name="mail" className="h-5 w-5" />
                </span>
                <h2 className="mt-3 font-heading text-xl font-semibold text-dark">Still have a question?</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-dark/70">
                  Send us a message through the contact form and we&apos;ll point you in the right direction.
                </p>
                <Link to={ROUTES.CONTACT} className="btn-primary mt-4 w-full">
                  <Icon name="mail" className="h-4 w-4" /> Contact Us
                </Link>
                <Link to={ROUTES.SHOP} className="btn-secondary mt-2.5 w-full">
                  <Icon name="store" className="h-4 w-4" /> Browse the Shop
                </Link>
              </div>

              <div className="rounded-2xl border border-beige bg-white/70 p-4 text-xs leading-relaxed text-dark/70">
                <p className="flex items-start gap-2">
                  <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                  <span>
                    Sweet Crumbs Bakery is a frontend-only demonstration. Orders, accounts and messages are
                    saved in this browser and nothing is sent to a real bakery.
                  </span>
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
