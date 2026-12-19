import { useMemo, useRef, useState } from 'react';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateSettingsForm } from '../utils/validation.js';
import { formatPKR } from '../utils/pricing.js';
import { formatDisplayDateTime } from '../utils/helpers.js';
import { FREE_DELIVERY_THRESHOLD } from '../utils/constants.js';

function toFormValues(settings) {
  return {
    bakeryName: settings.bakeryName || '',
    tagline: settings.tagline || '',
    phone: settings.phone || '',
    email: settings.email || '',
    address: settings.address || '',
    city: settings.city || '',
    openingHours: {
      weekdays: settings.openingHours?.weekdays || '',
      weekend: settings.openingHours?.weekend || '',
    },
    deliveryCharge:
      settings.deliveryCharge === null || settings.deliveryCharge === undefined
        ? ''
        : String(settings.deliveryCharge),
    social: {
      instagram: settings.social?.instagram || '',
      facebook: settings.social?.facebook || '',
      twitter: settings.social?.twitter || '',
      youtube: settings.social?.youtube || '',
    },
  };
}

function getByPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

function setByPath(obj, path, value) {
  const keys = path.split('.');
  if (keys.length === 1) return { ...obj, [keys[0]]: value };
  const [head, ...rest] = keys;
  return { ...obj, [head]: setByPath(obj[head] || {}, rest.join('.'), value) };
}

const SOCIAL_FIELDS = [
  { key: 'instagram', label: 'Instagram URL', placeholder: 'https://instagram.com/yourbakery' },
  { key: 'facebook', label: 'Facebook URL', placeholder: 'https://facebook.com/yourbakery' },
  { key: 'twitter', label: 'Twitter / X URL', placeholder: 'https://twitter.com/yourbakery' },
  { key: 'youtube', label: 'YouTube URL', placeholder: 'https://youtube.com/@yourbakery' },
];

export default function Settings() {
  useDocumentTitle('Settings · Admin');
  const { settings, updateSettings } = useData();
  const toast = useToast();
  const savedValues = useMemo(() => toFormValues(settings), [settings]);
  const [values, setValues] = useState(() => toFormValues(settings));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  const dirty = JSON.stringify(values) !== JSON.stringify(savedValues);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => setByPath(prev, name, value));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (formError) setFormError('');
  };

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleReset = () => {
    setValues(savedValues);
    setErrors({});
    setFormError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateSettingsForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    setSaving(true);
    const result = updateSettings({
      ...values,
      openingHours: { ...values.openingHours },
      social: { ...values.social },
    });
    setSaving(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'Settings could not be saved.');
      focusFirstInvalid();
      return;
    }
    setErrors({});
    setFormError('');
    setValues(toFormValues(result.settings));
    toast.success('Bakery settings saved and applied across the storefront.');
  };

  const previewCharge = Number(values.deliveryCharge);
  const chargePreview =
    Number.isFinite(previewCharge) && Number.isInteger(previewCharge) && previewCharge >= 0
      ? formatPKR(previewCharge)
      : '—';

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Configuration</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Settings</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/65">
            Update the bakery identity, contact details, opening hours, delivery charge and social links.
            Saved changes apply immediately to the header, footer, home page, about, FAQ, contact page,
            cart and checkout.
          </p>
        </div>
        {settings.updatedAt ? (
          <p className="shrink-0 text-xs text-dark/50">
            Last saved {formatDisplayDateTime(settings.updatedAt)}
          </p>
        ) : null}
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 max-w-4xl space-y-6">
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{formError}</span>
          </div>
        ) : null}

        {/* Bakery identity */}
        <section className="card p-5 sm:p-6" aria-labelledby="settings-identity-heading">
          <h2 id="settings-identity-heading" className="font-heading text-xl font-semibold text-dark">
            Bakery Identity
          </h2>
          <p className="mt-1 text-xs text-dark/60">
            Shown in the navbar logo, page footer and About page introduction.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Bakery Name"
              name="bakeryName"
              required
              value={values.bakeryName}
              onChange={handleChange}
              error={errors.bakeryName}
              maxLength={60}
              placeholder="Sweet Crumbs Bakery"
            />
            <Input
              label="Tagline"
              name="tagline"
              required
              value={values.tagline}
              onChange={handleChange}
              error={errors.tagline}
              maxLength={160}
              hint={`${values.tagline.length}/160 characters (min 5).`}
              placeholder="Handcrafted cakes, pastries, and breads…"
            />
          </div>
        </section>

        {/* Contact & address */}
        <section className="card p-5 sm:p-6" aria-labelledby="settings-contact-heading">
          <h2 id="settings-contact-heading" className="font-heading text-xl font-semibold text-dark">
            Contact &amp; Address
          </h2>
          <p className="mt-1 text-xs text-dark/60">
            Used in the footer, the Contact page and as default contact details.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone"
              name="phone"
              type="tel"
              required
              value={values.phone}
              onChange={handleChange}
              error={errors.phone}
              placeholder="+92 300 1234567"
              hint="10–15 digits; spaces, + and dashes are fine."
            />
            <Input
              label="Email"
              name="email"
              type="email"
              required
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="hello@sweetcrumbs.example"
            />
            <Input
              label="Street Address"
              name="address"
              required
              value={values.address}
              onChange={handleChange}
              error={errors.address}
              maxLength={200}
              placeholder="123 Baker Street, Gulberg III"
              containerClassName="sm:col-span-2"
            />
            <Input
              label="City"
              name="city"
              required
              value={values.city}
              onChange={handleChange}
              error={errors.city}
              maxLength={60}
              placeholder="Lahore"
            />
          </div>
        </section>

        {/* Opening hours */}
        <section className="card p-5 sm:p-6" aria-labelledby="settings-hours-heading">
          <h2 id="settings-hours-heading" className="font-heading text-xl font-semibold text-dark">
            Opening Hours
          </h2>
          <p className="mt-1 text-xs text-dark/60">
            Displayed on the Contact page and in the footer (Mon – Sat and Sunday).
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Weekday Hours (Mon – Sat)"
              name="openingHours.weekdays"
              required
              value={values.openingHours.weekdays}
              onChange={handleChange}
              error={errors['openingHours.weekdays']}
              maxLength={60}
              placeholder="9:00 AM – 10:00 PM"
            />
            <Input
              label="Weekend Hours (Sunday)"
              name="openingHours.weekend"
              required
              value={values.openingHours.weekend}
              onChange={handleChange}
              error={errors['openingHours.weekend']}
              maxLength={60}
              placeholder="10:00 AM – 9:00 PM"
            />
          </div>
        </section>

        {/* Delivery */}
        <section className="card p-5 sm:p-6" aria-labelledby="settings-delivery-heading">
          <h2 id="settings-delivery-heading" className="font-heading text-xl font-semibold text-dark">
            Delivery Charge
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-dark/60">
            Applied at checkout when the merchandise subtotal is below {formatPKR(FREE_DELIVERY_THRESHOLD)}{' '}
            before any coupon discount. Orders at or above {formatPKR(FREE_DELIVERY_THRESHOLD)} always get
            free delivery.
          </p>
          <div className="mt-4 max-w-xs">
            <Input
              label="Delivery Charge (PKR)"
              name="deliveryCharge"
              type="number"
              inputMode="numeric"
              required
              min="0"
              max="5000"
              step="1"
              value={values.deliveryCharge}
              onChange={handleChange}
              error={errors.deliveryCharge}
              placeholder="250"
              hint="Whole rupees, 0–5,000."
            />
          </div>
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-cream/70 px-3.5 py-3 text-xs leading-relaxed text-dark/70">
            <Icon name="truck" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
            <span>
              <span className="font-semibold text-dark">Current rule preview:</span> orders below{' '}
              {formatPKR(FREE_DELIVERY_THRESHOLD)} pay {chargePreview} delivery; orders of{' '}
              {formatPKR(FREE_DELIVERY_THRESHOLD)} or more pay Rs. 0 delivery.
            </span>
          </div>
        </section>

        {/* Social links */}
        <section className="card p-5 sm:p-6" aria-labelledby="settings-social-heading">
          <h2 id="settings-social-heading" className="font-heading text-xl font-semibold text-dark">
            Social Media Links
          </h2>
          <p className="mt-1 text-xs text-dark/60">
            Leave a field empty to hide that icon. Links must start with http:// or https:// and open in a
            new tab.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {SOCIAL_FIELDS.map((field) => (
              <Input
                key={field.key}
                label={field.label}
                name={`social.${field.key}`}
                type="url"
                optionalTag
                value={values.social[field.key]}
                onChange={handleChange}
                error={errors[`social.${field.key}`]}
                placeholder={field.placeholder}
              />
            ))}
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="lg" loading={saving} disabled={!dirty} icon="check">
            {saving ? 'Saving…' : 'Save Settings'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={handleReset}
            disabled={!dirty || saving}
          >
            Discard Changes
          </Button>
          {dirty ? (
            <span className="text-xs font-medium text-amber-800">You have unsaved changes.</span>
          ) : (
            <span className="text-xs text-dark/50">All changes are saved.</span>
          )}
        </div>
      </form>
    </>
  );
}
