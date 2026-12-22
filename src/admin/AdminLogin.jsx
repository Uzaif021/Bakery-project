import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Icon, LogoMark } from '../components/common/Icons.jsx';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateLoginForm } from '../utils/validation.js';
import { DEMO_CREDENTIALS, DEMO_DISCLOSURES } from '../utils/constants.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

function redirectTarget(location) {
  const from = location.state?.from;
  if (from && typeof from === 'object' && typeof from.pathname === 'string' && from.pathname.startsWith('/admin')) {
    return `${from.pathname}${from.search || ''}${from.hash || ''}`;
  }
  return '/admin/dashboard';
}

export default function AdminLogin() {
  useDocumentTitle('Admin Login');
  const { adminUser, adminLogin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (formError) setFormError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.email, values.password]);

  if (adminUser) {
    return <Navigate to={redirectTarget(location)} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const focusFirstInvalid = () => {
    const form = formRef.current;
    if (!form) return;
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateLoginForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      setTimeout(focusFirstInvalid, 0);
      return;
    }
    setSubmitting(true);
    const result = adminLogin(values);
    setSubmitting(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'Unable to sign in.');
      setTimeout(focusFirstInvalid, 0);
      return;
    }
    toast.success(`Welcome back, ${result.user.fullName}.`);
    navigate(redirectTarget(location), { replace: true });
  };

  const fillDemo = () => {
    setValues({ email: DEMO_CREDENTIALS.admin.email, password: DEMO_CREDENTIALS.admin.password });
    setErrors({});
    setFormError('');
  };

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-chocolate via-[#5C331A] to-dark px-4 py-8 text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <Link to="/" className="mx-auto mb-6 inline-flex items-center gap-2.5 rounded-lg" aria-label="Sweet Crumbs Bakery — home">
          <LogoMark className="h-11 w-11" />
          <span className="font-heading text-xl font-bold text-white">Sweet Crumbs Bakery</span>
        </Link>

        <div className="rounded-2xl bg-white p-6 text-dark shadow-card sm:p-8">
          <div className="mb-5 flex items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-chocolate/10 text-chocolate">
              <Icon name="lock" className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-heading text-2xl font-bold text-dark">Admin Sign In</h1>
              <p className="mt-1 text-sm text-dark/70">Sign in to manage products, orders, and store settings.</p>
            </div>
          </div>

          <div className="demo-note mb-5" role="note">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-chocolate" />
            <span>{DEMO_DISCLOSURES.admin}</span>
          </div>

          {formError ? (
            <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}

          <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
            <Input
              label="Admin email"
              name="email"
              type="email"
              autoComplete="username"
              required
              value={values.email}
              onChange={handleChange}
              error={errors.email}
              placeholder="admin@sweetcrumbs.example"
            />
            <div>
              <label htmlFor="admin-password" className="field-label">
                Password<span className="ml-0.5 text-red-700" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={values.password}
                  onChange={handleChange}
                  aria-invalid={errors.password ? 'true' : undefined}
                  aria-describedby={errors.password ? 'admin-password-error' : undefined}
                  placeholder="Enter your admin password"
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
                <p id="admin-password-error" className="field-error" role="alert">
                  {errors.password}
                </p>
              ) : null}
            </div>

            <Button type="submit" fullWidth loading={submitting} icon="lock">
              {submitting ? 'Signing in…' : 'Sign In to Admin'}
            </Button>
          </form>

          <div className="mt-5 rounded-xl border border-dashed border-caramel bg-cream/70 p-4 text-sm">
            <p className="font-semibold text-dark">Demo admin credentials</p>
            <p className="mt-1 break-all text-xs text-dark/70">
              Email: <code className="font-semibold text-chocolate">{DEMO_CREDENTIALS.admin.email}</code>
              <br />
              Password: <code className="font-semibold text-chocolate">{DEMO_CREDENTIALS.admin.password}</code>
            </p>
            <button type="button" onClick={fillDemo} className="btn-secondary btn-sm mt-3">
              <Icon name="sparkles" className="h-3.5 w-3.5" /> Fill demo credentials
            </button>
          </div>
        </div>

        <Link
          to="/"
          className="mx-auto mt-6 inline-flex items-center gap-2 text-sm text-cream/80 underline-offset-4 transition hover:text-white hover:underline"
        >
          <Icon name="chevronLeft" className="h-4 w-4" /> Back to storefront
        </Link>
      </div>
    </main>
  );
}
