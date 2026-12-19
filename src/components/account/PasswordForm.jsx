import { useRef, useState } from 'react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { Icon } from '../common/Icons.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { validatePasswordChangeForm } from '../../utils/validation.js';

const EMPTY = { currentPassword: '', newPassword: '', confirmPassword: '' };

/** Change the signed-in customer's demo password after verifying the current one. */
export default function PasswordForm() {
  const { changePassword } = useAuth();
  const toast = useToast();
  const formRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (formError) setFormError('');
    if (success) setSuccess('');
  };

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validatePasswordChangeForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    setSubmitting(true);
    const result = changePassword(values);
    setSubmitting(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'Could not change your password.');
      focusFirstInvalid();
      return;
    }
    setValues(EMPTY);
    setErrors({});
    setFormError('');
    setSuccess('Your demo password has been changed. Use the new password the next time you log in.');
    toast.success('Password updated.');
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

      {success ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      ) : null}

      <Input
        label="Current Password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
        value={values.currentPassword}
        onChange={handleChange}
        error={errors.currentPassword}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="New Password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          value={values.newPassword}
          onChange={handleChange}
          error={errors.newPassword}
          hint="At least 8 characters with a letter and a digit."
        />
        <Input
          label="Confirm New Password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
      </div>

      <Button type="submit" loading={submitting} icon="lock">
        {submitting ? 'Updating…' : 'Change Password'}
      </Button>
    </form>
  );
}
