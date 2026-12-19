import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateContactForm } from '../utils/validation.js';
import { DEMO_DISCLOSURES, ROUTES } from '../utils/constants.js';

const SOCIAL_LINKS = [
  { key: 'instagram', label: 'Instagram', icon: 'instagram' },
  { key: 'facebook', label: 'Facebook', icon: 'facebook' },
  { key: 'twitter', label: 'Twitter / X', icon: 'twitter' },
  { key: 'youtube', label: 'YouTube', icon: 'youtube' },
];

const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  useDocumentTitle('Contact Us');
  const { settings, submitContactMessage } = useData();
  const { currentUser } = useAuth();
  const formRef = useRef(null);
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    name: currentUser?.fullName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitted, setSubmitted] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const socials = SOCIAL_LINKS.map((item) => ({
    ...item,
    url: String(settings.social?.[item.key] || '').trim(),
  })).filter((item) => item.url);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (formError) setFormError('');
  };

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateContactForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    setSubmitting(true);
    const result = submitContactMessage(values);
    setSubmitting(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'Your message could not be sent. Please try again.');
      focusFirstInvalid();
      return;
    }
    setErrors({});
    setFormError('');
    setSubmitted({ name: values.name.trim(), subject: values.subject.trim() });
    setValues((prev) => ({ ...EMPTY, name: prev.name, email: prev.email, phone: prev.phone }));
  };

  return (
    <>
      <PageHeader
        title="Contact Us"
        subtitle="Questions about a cake, an order or a custom request? Send us a message and we'll get back to you."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Contact Us' },
        ]}
      />

      <section className="bg-cream py-8 sm:py-10 lg:py-12">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-8">
            {/* Form */}
            <div className="min-w-0">
              <div className="demo-note mb-5" role="note">
                <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
                <span>{DEMO_DISCLOSURES.contact}</span>
              </div>

              <div className="card p-5 sm:p-6 lg:p-8">
                {submitted ? (
                  <div
                    role="status"
                    className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 sm:p-6"
                  >
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <Icon name="check" className="h-6 w-6" />
                    </span>
                    <h2 className="mt-3 font-heading text-2xl font-bold">Thanks, {submitted.name}!</h2>
                    <p className="mt-2 text-sm leading-relaxed text-emerald-900">
                      Your message about{' '}
                      <span className="font-semibold">“{submitted.subject}”</span> has been saved locally.
                      Because this is a demo, no email is actually sent — but you can submit another
                      message any time.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => setSubmitted(null)}
                        className="btn-secondary btn-sm"
                      >
                        <Icon name="edit" className="h-4 w-4" /> Send another message
                      </button>
                      <a href="#contact-details" className="btn-primary btn-sm">
                        <Icon name="mapPin" className="h-4 w-4" /> View bakery details
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-chocolate">
                        <Icon name="mail" className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="font-heading text-2xl font-bold text-dark">Send Us a Message</h2>
                        <p className="mt-1 text-sm text-dark/65">
                          Fill in the form below and we&apos;ll get back to you as soon as we can.
                        </p>
                      </div>
                    </div>

                    {formError ? (
                      <div
                        role="alert"
                        className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                      >
                        <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    ) : null}

                    <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="Name"
                          name="name"
                          autoComplete="name"
                          required
                          value={values.name}
                          onChange={handleChange}
                          error={errors.name}
                          placeholder="Your full name"
                        />
                        <Input
                          label="Email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={values.email}
                          onChange={handleChange}
                          error={errors.email}
                          placeholder="you@example.com"
                        />
                        <Input
                          label="Phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          required
                          value={values.phone}
                          onChange={handleChange}
                          error={errors.phone}
                          placeholder="+92 300 1234567"
                          hint="10–15 digits; spaces, + and dashes are fine."
                        />
                        <Input
                          label="Subject"
                          name="subject"
                          required
                          value={values.subject}
                          onChange={handleChange}
                          error={errors.subject}
                          placeholder="e.g. Custom birthday cake enquiry"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="field-label">
                          Message<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          rows={5}
                          required
                          maxLength={1000}
                          value={values.message}
                          onChange={handleChange}
                          aria-invalid={errors.message ? 'true' : undefined}
                          aria-describedby={errors.message ? 'contact-message-error' : 'contact-message-hint'}
                          placeholder="Tell us a little about what you need…"
                          className={`field-input ${errors.message ? 'field-input-error' : ''}`}
                        />
                        <p
                          id={errors.message ? 'contact-message-error' : 'contact-message-hint'}
                          className={
                            errors.message
                              ? 'field-error'
                              : 'field-hint flex justify-between gap-2'
                          }
                          role={errors.message ? 'alert' : undefined}
                        >
                          <span>{errors.message || 'At least 10 characters.'}</span>
                          {!errors.message ? (
                            <span className="shrink-0 font-medium">{values.message.length}/1000</span>
                          ) : null}
                        </p>
                      </div>

                      <Button type="submit" size="lg" loading={submitting} icon="mail">
                        {submitting ? 'Saving…' : 'Send Message'}
                      </Button>
                    </form>
                  </>
                )}
              </div>
            </div>

            {/* Details from settings */}
            <aside id="contact-details" className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
              <div className="card p-5 sm:p-6">
                <h2 className="font-heading text-xl font-semibold text-dark">Bakery Details</h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <div className="flex gap-3">
                    <Icon name="mapPin" className="mt-0.5 h-5 w-5 shrink-0 text-chocolate" />
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-dark/50">Address</dt>
                      <dd className="mt-0.5 text-dark/80">
                        {settings.address}
                        {settings.city ? `, ${settings.city}` : ''}
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-chocolate" />
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-dark/50">Phone</dt>
                      <dd className="mt-0.5 text-dark/80">
                        <a href={`tel:${String(settings.phone || '').replace(/\s+/g, '')}`} className="hover:text-chocolate hover:underline">
                          {settings.phone}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Icon name="mail" className="mt-0.5 h-5 w-5 shrink-0 text-chocolate" />
                    <div className="min-w-0">
                      <dt className="text-xs font-semibold uppercase tracking-wider text-dark/50">Email</dt>
                      <dd className="mt-0.5 break-all text-dark/80">
                        <a href={`mailto:${settings.email}`} className="hover:text-chocolate hover:underline">
                          {settings.email}
                        </a>
                      </dd>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-chocolate" />
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wider text-dark/50">
                        Opening Hours
                      </dt>
                      <dd className="mt-0.5 text-dark/80">
                        Mon – Sat: {settings.openingHours?.weekdays}
                        <br />
                        Sunday: {settings.openingHours?.weekend}
                      </dd>
                    </div>
                  </div>
                </dl>

                {socials.length > 0 ? (
                  <div className="mt-5 border-t border-beige pt-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-dark/50">
                      Follow Us
                    </h3>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {socials.map((social) => (
                        <a
                          key={social.key}
                          href={social.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${social.label} (opens in a new tab)`}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-beige bg-cream/60 text-chocolate transition hover:border-caramel hover:bg-cream"
                        >
                          <Icon name={social.icon} className="h-5 w-5" />
                        </a>
                      ))}
                    </div>
                    <p className="mt-2 text-[11px] text-dark/50">Links open external social sites in a new tab.</p>
                  </div>
                ) : null}
              </div>

              <div className="card p-5 text-sm sm:p-6">
                <h2 className="font-heading text-lg font-semibold text-dark">Need a quick answer?</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-dark/65">
                  Many common questions about ordering, delivery and customization are answered in our FAQ.
                </p>
                <Link to={ROUTES.FAQ} className="btn-secondary btn-sm mt-3.5 w-full">
                  <Icon name="info" className="h-4 w-4" /> Read the FAQ
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
