import { useId, useRef, useState } from 'react';
import { Icon } from '../common/Icons.jsx';
import Button from '../common/Button.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { validateEmail } from '../../utils/validation.js';
import { DEMO_DISCLOSURES } from '../../utils/constants.js';

/**
 * Newsletter signup form with email format validation, duplicate rejection and a persistent
 * success state. All subscriptions are stored locally only.
 */
export default function Newsletter({ compact = false }) {
  const { subscribeNewsletter } = useData();
  const toast = useToast();
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const inputRef = useRef(null);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    const emailError = validateEmail(trimmed);
    if (emailError) {
      setError(emailError);
      inputRef.current?.focus();
      return;
    }
    const result = subscribeNewsletter(trimmed);
    if (!result.ok) {
      const message = result.errors?.email || result.error || 'Could not subscribe. Please try again.';
      setError(message);
      if (/already subscribed/i.test(message)) {
        toast.info(message);
      } else {
        toast.error(result.error || message);
      }
      inputRef.current?.focus();
      return;
    }
    setError('');
    setSubscribed(true);
    toast.success('You are subscribed to Sweet Crumbs updates!');
  };

  return (
    <section
      aria-labelledby={`${inputId}-heading`}
      className={
        compact
          ? 'rounded-2xl border border-caramel/60 bg-cream/70 p-5 sm:p-6'
          : 'relative overflow-hidden bg-gradient-to-br from-chocolate via-[#5C331A] to-dark text-white'
      }
    >
      {!compact ? (
        <>
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-caramel/20" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-white/5" aria-hidden="true" />
        </>
      ) : null}
      <div className={compact ? '' : 'container-page relative py-14 sm:py-16'}>
        <div className="mx-auto max-w-2xl text-center">
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${
              compact ? 'bg-chocolate/10 text-chocolate' : 'bg-white/10 text-caramel'
            }`}
          >
            <Icon name="mail" className="h-6 w-6" />
          </span>
          <h2
            id={`${inputId}-heading`}
            className={`mt-4 font-heading text-2xl font-bold sm:text-3xl ${compact ? 'text-dark' : 'text-white'}`}
          >
            Get Sweet Updates!
          </h2>
          <p className={`mx-auto mt-3 max-w-xl text-sm leading-relaxed sm:text-base ${compact ? 'text-dark/70' : 'text-cream/85'}`}>
            Be the first to hear about seasonal bakes, new flavors and subscriber-only offers — fresh from
            our oven to your inbox.
          </p>

          {subscribed ? (
            <div
              role="status"
              className={`mx-auto mt-6 flex max-w-md flex-col items-center gap-2 rounded-2xl border px-5 py-5 text-sm ${
                compact
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-white/20 bg-white/10 text-cream'
              }`}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Icon name="check" className="h-5 w-5" />
              </span>
              <p className="font-heading text-lg font-semibold">You&apos;re on the list!</p>
              <p className={compact ? 'text-emerald-800' : 'text-cream/80'}>
                Thank you for subscribing with <span className="font-semibold">{email.trim().toLowerCase()}</span>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubscribed(false);
                  setEmail('');
                }}
                className={`mt-1 text-xs font-semibold underline underline-offset-2 ${
                  compact ? 'text-emerald-800' : 'text-caramel'
                }`}
              >
                Subscribe another email
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mx-auto mt-6 max-w-lg">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor={inputId} className="sr-only">
                  Email address
                </label>
                <input
                  ref={inputRef}
                  id={inputId}
                  name="newsletterEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError('');
                  }}
                  aria-invalid={error ? 'true' : undefined}
                  aria-describedby={error ? errorId : undefined}
                  className={`field-input h-12 flex-1 rounded-full px-5 ${
                    error ? 'field-input-error' : ''
                  }`}
                />
                <Button type="submit" size="lg" icon="mail" className="shrink-0">
                  Subscribe
                </Button>
              </div>
              {error ? (
                <p id={errorId} role="alert" className={`field-error justify-center ${compact ? '' : 'text-amber-200'}`}>
                  {error}
                </p>
              ) : null}
            </form>
          )}

          <p className={`mx-auto mt-4 flex max-w-lg items-start justify-center gap-2 text-xs leading-relaxed ${compact ? 'text-dark/60' : 'text-cream/65'}`}>
            <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{DEMO_DISCLOSURES.newsletter}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
