import Input from '../common/Input.jsx';
import { Icon } from '../common/Icons.jsx';
import {
  DEFAULT_PAYMENT_METHOD,
  DELIVERY_TIME_SLOTS,
  DEMO_DISCLOSURES,
  PAYMENT_METHODS,
  UNAVAILABLE_PAYMENT_METHOD,
} from '../../utils/constants.js';

/**
 * Controlled checkout form. Field errors are keyed by field name and surfaced inline.
 */
export default function CheckoutForm({ values, errors = {}, onChange, today, formRef, disabled = false }) {
  const set = (field) => (event) => onChange(field, event.target.value);
  const notesLeft = 300 - String(values.notes || '').length;

  return (
    <form ref={formRef} id="checkout-form" onSubmit={(e) => e.preventDefault()} noValidate className="space-y-8">
      {/* Customer details */}
      <section aria-labelledby="checkout-contact-heading" className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
            <Icon name="user" className="h-5 w-5" />
          </span>
          <div>
            <h2 id="checkout-contact-heading" className="font-heading text-xl font-semibold text-dark">
              Contact Details
            </h2>
            <p className="mt-0.5 text-xs text-dark/60">
              We&apos;ll use these details to confirm your demo order.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            name="fullName"
            required
            autoComplete="name"
            value={values.fullName}
            onChange={set('fullName')}
            error={errors.fullName}
            disabled={disabled}
            placeholder="e.g. Ayesha Khan"
            containerClassName="sm:col-span-2"
          />
          <Input
            label="Email Address"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
            disabled={disabled}
            placeholder="you@example.com"
          />
          <Input
            label="Phone Number"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={values.phone}
            onChange={set('phone')}
            error={errors.phone}
            disabled={disabled}
            placeholder="+92 300 1234567"
            hint="10–15 digits; spaces, + and dashes are fine."
          />
        </div>
      </section>

      {/* Delivery address */}
      <section aria-labelledby="checkout-address-heading" className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
            <Icon name="mapPin" className="h-5 w-5" />
          </span>
          <div>
            <h2 id="checkout-address-heading" className="font-heading text-xl font-semibold text-dark">
              Delivery Address
            </h2>
            <p className="mt-0.5 text-xs text-dark/60">
              Where should we bring your freshly baked order? (Demo only — nothing is actually delivered.)
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-6">
          <Input
            label="Complete Address"
            name="address"
            as="textarea"
            rows={2}
            required
            autoComplete="street-address"
            value={values.address}
            onChange={set('address')}
            error={errors.address}
            disabled={disabled}
            placeholder="House / flat, street, block, area"
            containerClassName="sm:col-span-6"
          />
          <Input
            label="City"
            name="city"
            required
            autoComplete="address-level2"
            value={values.city}
            onChange={set('city')}
            error={errors.city}
            disabled={disabled}
            placeholder="e.g. Lahore"
            containerClassName="sm:col-span-3"
          />
          <Input
            label="Postal Code"
            name="postalCode"
            inputMode="numeric"
            required
            autoComplete="postal-code"
            value={values.postalCode}
            onChange={set('postalCode')}
            error={errors.postalCode}
            disabled={disabled}
            placeholder="5 digits, e.g. 54660"
            maxLength={5}
            containerClassName="sm:col-span-3"
          />
        </div>
      </section>

      {/* Delivery schedule */}
      <section aria-labelledby="checkout-delivery-heading" className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
            <Icon name="truck" className="h-5 w-5" />
          </span>
          <div>
            <h2 id="checkout-delivery-heading" className="font-heading text-xl font-semibold text-dark">
              Delivery Date &amp; Time
            </h2>
            <p className="mt-0.5 text-xs text-dark/60">
              Choose today or any future date and a convenient two-hour time slot.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Input
            label="Delivery Date"
            name="deliveryDate"
            type="date"
            required
            min={today}
            value={values.deliveryDate}
            onChange={set('deliveryDate')}
            error={errors.deliveryDate}
            disabled={disabled}
            hint="Today or a later date."
          />
          <div>
            <label htmlFor="deliveryTime" className="field-label">
              Delivery Time<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
            </label>
            <select
              id="deliveryTime"
              name="deliveryTime"
              required
              value={values.deliveryTime}
              onChange={set('deliveryTime')}
              disabled={disabled}
              aria-invalid={errors.deliveryTime ? 'true' : undefined}
              aria-describedby={errors.deliveryTime ? 'deliveryTime-error' : undefined}
              className={`field-input ${errors.deliveryTime ? 'field-input-error' : ''}`}
            >
              <option value="">Select a time slot</option>
              {DELIVERY_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
            {errors.deliveryTime ? (
              <p id="deliveryTime-error" role="alert" className="field-error">
                {errors.deliveryTime}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="orderNotes" className="field-label">
              Order Notes
            </label>
            <textarea
              id="orderNotes"
              name="notes"
              rows={3}
              maxLength={300}
              value={values.notes}
              onChange={set('notes')}
              disabled={disabled}
              aria-invalid={errors.notes ? 'true' : undefined}
              aria-describedby="orderNotes-hint"
              placeholder="Gate code, landmark, or a little note for the delivery rider…"
              className={`field-input ${errors.notes ? 'field-input-error' : ''}`}
            />
            <p id="orderNotes-hint" className={`field-hint flex justify-between gap-2 ${errors.notes ? '!text-red-700' : ''}`}>
              <span>{errors.notes || 'Optional, up to 300 characters.'}</span>
              <span className="shrink-0 font-medium">{notesLeft} left</span>
            </p>
          </div>
        </div>
      </section>

      {/* Payment */}
      <section aria-labelledby="checkout-payment-heading" className="card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-chocolate">
            <Icon name="lock" className="h-5 w-5" />
          </span>
          <div>
            <h2 id="checkout-payment-heading" className="font-heading text-xl font-semibold text-dark">
              Payment Method
            </h2>
            <p className="mt-0.5 text-xs text-dark/60">
              No card, bank or wallet details are ever collected in this demo.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3" role="radiogroup" aria-labelledby="checkout-payment-heading">
          {PAYMENT_METHODS.map((method) => {
            const checked = values.paymentMethod === method;
            return (
              <label
                key={method}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
                  checked ? 'border-chocolate bg-cream/70' : 'border-beige bg-white hover:border-caramel'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={checked}
                  onChange={() => onChange('paymentMethod', method)}
                  disabled={disabled}
                  className="mt-0.5 h-4 w-4 accent-chocolate"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-dark">{method}</span>
                    <span className="pill bg-emerald-100 text-emerald-800">Default</span>
                  </span>
                  <span className="mt-0.5 block text-xs text-dark/60">
                    Pay with cash when your demo order arrives. No online payment is processed.
                  </span>
                </span>
              </label>
            );
          })}

          <label className="flex cursor-not-allowed items-start gap-3 rounded-xl border-2 border-dashed border-beige bg-cream/40 p-4 opacity-80">
            <input
              type="radio"
              name="paymentMethod"
              value={UNAVAILABLE_PAYMENT_METHOD}
              checked={false}
              disabled
              aria-describedby="online-payment-note"
              className="mt-0.5 h-4 w-4"
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-dark/70">{UNAVAILABLE_PAYMENT_METHOD}</span>
                <span className="pill bg-amber-100 text-amber-900">{DEMO_DISCLOSURES.onlinePayment}</span>
              </span>
              <span id="online-payment-note" className="mt-0.5 block text-xs text-dark/60">
                Online Payment is unavailable in this frontend-only demo. Please use Cash on Delivery.
              </span>
            </span>
          </label>
        </div>
        {errors.paymentMethod ? (
          <p role="alert" className="field-error">
            <Icon name="alert" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {errors.paymentMethod}
          </p>
        ) : null}
        <input type="hidden" name="paymentMethodValue" value={values.paymentMethod || DEFAULT_PAYMENT_METHOD} />
      </section>
    </form>
  );
}
