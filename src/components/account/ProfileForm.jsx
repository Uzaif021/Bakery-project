import { useEffect, useRef, useState } from 'react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { Icon } from '../common/Icons.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { validateProfileForm } from '../../utils/validation.js';

function valuesFromUser(user) {
  return {
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    postalCode: user?.postalCode || '',
  };
}

/**
 * Edit the signed-in customer's profile. Phone is required; address, city and postal code may be
 * left empty (validation applies only when a value is entered).
 */
export default function ProfileForm() {
  const { currentUser, updateProfile } = useAuth();
  const toast = useToast();
  const formRef = useRef(null);
  const [values, setValues] = useState(() => valuesFromUser(currentUser));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Keep the form in sync if the account changes (e.g. profile saved elsewhere or re-login).
  useEffect(() => {
    setValues(valuesFromUser(currentUser));
    setErrors({});
    setFormError('');
  }, [currentUser?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (formError) setFormError('');
    if (saved) setSaved(false);
  };

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateProfileForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      setSaved(false);
      focusFirstInvalid();
      return;
    }
    setSubmitting(true);
    const result = updateProfile(values);
    setSubmitting(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'Could not save your profile.');
      setSaved(false);
      focusFirstInvalid();
      return;
    }
    setErrors({});
    setFormError('');
    setSaved(true);
    toast.success('Your profile has been updated.');
  };

  const handleReset = () => {
    setValues(valuesFromUser(currentUser));
    setErrors({});
    setFormError('');
    setSaved(false);
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      {saved ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Your profile changes have been saved in this browser.</span>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          name="fullName"
          autoComplete="name"
          required
          value={values.fullName}
          onChange={handleChange}
          error={errors.fullName}
        />
        <Input
          label="Phone Number"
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
          label="Email Address"
          name="email"
          type="email"
          value={currentUser?.email || ''}
          readOnly
          disabled
          hint="Your sign-in email cannot be changed in this demo."
          containerClassName="sm:col-span-2"
        />
        <Input
          label="Address"
          name="address"
          as="textarea"
          rows={2}
          autoComplete="street-address"
          optionalTag
          value={values.address}
          onChange={handleChange}
          error={errors.address}
          placeholder="House / flat, street, block, area"
          containerClassName="sm:col-span-2"
        />
        <Input
          label="City"
          name="city"
          autoComplete="address-level2"
          optionalTag
          value={values.city}
          onChange={handleChange}
          error={errors.city}
          placeholder="e.g. Lahore"
        />
        <Input
          label="Postal Code"
          name="postalCode"
          inputMode="numeric"
          autoComplete="postal-code"
          optionalTag
          value={values.postalCode}
          onChange={handleChange}
          error={errors.postalCode}
          placeholder="5 digits, e.g. 54660"
          maxLength={5}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" loading={submitting} icon="check">
          {submitting ? 'Saving…' : 'Save Profile'}
        </Button>
        <Button type="button" variant="secondary" onClick={handleReset} disabled={submitting}>
          Reset
        </Button>
      </div>
    </form>
  );
}
