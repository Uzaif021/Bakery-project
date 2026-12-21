import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/common/Icons.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateLoginForm } from '../utils/validation.js';
import { DEMO_CREDENTIALS, DEMO_DISCLOSURES, ROUTES } from '../utils/constants.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

function redirectTarget(location) {
  const from = location.state?.from;
  if (from && typeof from === 'object' && typeof from.pathname === 'string' && !from.pathname.startsWith('/admin')) {
    return `${from.pathname}${from.search || ''}${from.hash || ''}`;
  }
  return ROUTES.ACCOUNT;
}

export default function Login() {
  useDocumentTitle('Log In');
  const { currentUser, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (currentUser) {
    return <Navigate to={redirectTarget(location)} replace />;
  }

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
    const validation = validateLoginForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    setSubmitting(true);
    const result = login(values);
    setSubmitting(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'Unable to sign in.');
      focusFirstInvalid();
      return;
    }
    toast.success(`Welcome back, ${result.user.fullName}!`);
    navigate(redirectTarget(location), { replace: true });
  };

  const fillDemo = () => {
    setValues({ email: DEMO_CREDENTIALS.customer.email, password: DEMO_CREDENTIALS.customer.password });
    setErrors({});
    setFormError('');
  };

  return (
    <section className="bg-cream py-10 sm:py-14">
      <div className="container-page">
        <div className="mx-auto w-full max-w-md">
          <div className="text-center">
            <p className="eyebrow">Welcome back</p>
            <h1 className="mt-2 font-heading text-3xl font-bold text-dark sm:text-4xl">Log In</h1>
            <p className="mt-2 text-sm text-dark/70">
              Sign in to your demo account to track orders and manage your profile.
            </p>
          </div>

          <div className="card mt-6 p-6 sm:p-8">
            <div className="demo-note mb-5" role="note">
              <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
              <span>{DEMO_DISCLOSURES.auth}</span>
            </div>

            {formError ? (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            ) : null}

            <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                label="Email Address"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="you@example.com"
              />
              <div>
                <label htmlFor="login-password" className="field-label">
                  Password<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={values.password}
                    onChange={handleChange}
                    aria-invalid={errors.password ? 'true' : undefined}
                    aria-describedby={errors.password ? 'login-password-error' : undefined}
                    placeholder="Enter your password"
                    className={`field-input pr-12 ${errors.password ? 'field-input-error' : ''}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-xl text-dark/70 transition hover:text-chocolate"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    <Icon name="eye" className="h-4 w-4" />
                  </button>
                </div>
                {errors.password ? (
                  <p id="login-password-error" className="field-error" role="alert">
                    {errors.password}
                  </p>
                ) : null}
              </div>

              <Button type="submit" fullWidth loading={submitting} icon="lock">
                {submitting ? 'Signing in…' : 'Log In'}
              </Button>
            </form>

            <div className="mt-5 rounded-xl border border-dashed border-caramel bg-cream/70 p-4 text-sm">
              <p className="font-semibold text-dark">Demo customer account</p>
              <p className="mt-1 break-all text-xs text-dark/70">
                Email: <code className="font-semibold text-chocolate">{DEMO_CREDENTIALS.customer.email}</code>
                <br />
                Password: <code className="font-semibold text-chocolate">{DEMO_CREDENTIALS.customer.password}</code>
              </p>
              <button type="button" onClick={fillDemo} className="btn-secondary btn-sm mt-3">
                <Icon name="sparkles" className="h-3.5 w-3.5" /> Fill demo credentials
              </button>
            </div>

            <p className="mt-5 text-center text-sm text-dark/70">
              New to Sweet Crumbs?{' '}
              <Link
                to={ROUTES.SIGNUP}
                state={location.state}
                className="font-semibold text-chocolate underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          <p className="mt-5 text-center text-xs text-dark/70">
            <Link to={ROUTES.HOME} className="inline-flex items-center gap-1.5 font-semibold text-chocolate hover:underline">
              <Icon name="chevronLeft" className="h-3.5 w-3.5" /> Back to storefront
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
