import { useRef, useState } from 'react';
import Modal from '../components/common/Modal.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateOfferForm } from '../utils/validation.js';
import { isOfferExpired } from '../utils/orders.js';
import { getTodayLocalDate, formatDisplayDate } from '../utils/helpers.js';

function initialOfferValues(offer) {
  if (!offer) {
    return {
      code: '',
      name: '',
      description: '',
      discountPercent: '10',
      expiresAt: '',
      enabled: true,
    };
  }
  return {
    code: offer.code || '',
    name: offer.name || '',
    description: offer.description || '',
    discountPercent: String(offer.discountPercent ?? ''),
    expiresAt: offer.expiresAt || '',
    enabled: offer.enabled !== false,
  };
}

function offerStatus(offer, today) {
  if (isOfferExpired(offer, today)) return 'expired';
  if (offer.enabled) return 'active';
  return 'disabled';
}

const STATUS_STYLES = {
  active: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  disabled: 'bg-beige text-dark/70 ring-caramel',
  expired: 'bg-amber-100 text-amber-900 ring-amber-200',
};

export default function Offers() {
  useDocumentTitle('Offers · Admin');
  const { offers, addOffer, updateOffer, deleteOffer, toggleOffer } = useData();
  const toast = useToast();
  const today = getTodayLocalDate();
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit', offer? }
  const [values, setValues] = useState(initialOfferValues());
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef(null);

  const sorted = [...offers].sort((a, b) => {
    const sa = offerStatus(a, today);
    const sb = offerStatus(b, today);
    const rank = { active: 0, disabled: 1, expired: 2 };
    return rank[sa] - rank[sb] || String(a.code).localeCompare(String(b.code));
  });

  const openAdd = () => {
    setValues(initialOfferValues());
    setErrors({});
    setFormError('');
    setModal({ mode: 'add' });
  };

  const openEdit = (offer) => {
    setValues(initialOfferValues(offer));
    setErrors({});
    setFormError('');
    setModal({ mode: 'edit', offer });
  };

  const closeModal = () => {
    if (saving) return;
    setModal(null);
  };

  const setField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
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
    const editingId = modal?.mode === 'edit' ? modal.offer.id : null;
    const normalized = { ...values, code: String(values.code).trim().toUpperCase() };
    const validation = validateOfferForm(normalized, offers, editingId);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    if (normalized.enabled && Number(normalized.discountPercent) <= 0) {
      const message = 'An active offer needs a discount greater than 0%.';
      setErrors((prev) => ({ ...prev, discountPercent: message }));
      setFormError(message);
      focusFirstInvalid();
      return;
    }
    setSaving(true);
    const payload = { ...normalized, expiresAt: normalized.expiresAt || null };
    const result =
      modal.mode === 'edit' ? updateOffer(modal.offer.id, payload) : addOffer(payload);
    setSaving(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'The offer could not be saved.');
      focusFirstInvalid();
      return;
    }
    toast.success(
      modal.mode === 'edit'
        ? `Offer ${result.offer.code} was updated.`
        : `Offer ${result.offer.code} was created.`,
    );
    setModal(null);
  };

  const handleToggle = (offer) => {
    const result = toggleOffer(offer.id);
    if (!result.ok) {
      toast.error(result.error || 'Could not update this offer.');
      return;
    }
    toast.success(
      result.offer.enabled
        ? `${result.offer.code} is now enabled.${isOfferExpired(result.offer, today) ? ' Note: it is past its expiry date and will not redeem.' : ''}`
        : `${result.offer.code} is now disabled.`,
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = deleteOffer(deleteTarget.id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not delete this offer.');
      setDeleteTarget(null);
      return;
    }
    toast.success(`Offer ${deleteTarget.code} was deleted.`);
    setDeleteTarget(null);
  };

  const todayLabel = formatDisplayDate(today);

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Promotions</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Offers &amp; Coupons</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/65">
            Create and manage demo coupon codes. Enabled, non-expired offers can be redeemed in the cart —
            one coupon per order. Today is {todayLabel} in this browser.
          </p>
        </div>
        <Button onClick={openAdd} icon="plus" className="shrink-0">
          Add Offer
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon="tag"
            title="No offers yet"
            message="Create a coupon code so customers can enjoy a discount at checkout."
          >
            <Button onClick={openAdd} icon="plus">
              Add Offer
            </Button>
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {sorted.map((offer) => {
            const status = offerStatus(offer, today);
            return (
              <li key={offer.id} className="card flex h-full flex-col p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-dashed border-caramel bg-cream/70 px-2.5 py-1 font-mono text-sm font-bold tracking-wider text-chocolate">
                        {offer.code}
                      </span>
                      <span className={`pill ring-1 ring-inset ${STATUS_STYLES[status]}`}>
                        {status === 'active' ? 'Active' : status === 'expired' ? 'Expired' : 'Disabled'}
                      </span>
                    </div>
                    <h2 className="mt-2 font-heading text-lg font-semibold text-dark">{offer.name}</h2>
                  </div>
                  <p className="shrink-0 font-heading text-2xl font-bold text-chocolate">
                    {offer.discountPercent}%{' '}
                    <span className="text-xs font-medium uppercase tracking-wider text-dark/50">off</span>
                  </p>
                </div>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-dark/65">{offer.description}</p>

                <div className="mt-4 grid gap-2 rounded-xl bg-cream/60 px-3.5 py-3 text-xs text-dark/70 sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-dark/80">Expiry:</span>{' '}
                    {offer.expiresAt ? formatDisplayDate(offer.expiresAt) : 'No expiry'}
                    {status === 'expired' ? (
                      <span className="ml-1 font-semibold text-amber-800">(expired)</span>
                    ) : null}
                  </p>
                  <p>
                    <span className="font-semibold text-dark/80">Redemption:</span>{' '}
                    {status === 'active'
                      ? 'Redeemable in cart'
                      : status === 'expired'
                        ? 'Rejected — expired'
                        : 'Rejected — disabled'}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-beige pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleToggle(offer)}
                    aria-pressed={offer.enabled !== false}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
                      offer.enabled !== false
                        ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-cream text-dark/70 hover:bg-caramel/30'
                    }`}
                    aria-label={`${offer.enabled !== false ? 'Disable' : 'Enable'} offer ${offer.code}`}
                  >
                    <Icon name={offer.enabled !== false ? 'check' : 'close'} className="h-3.5 w-3.5" />
                    {offer.enabled !== false ? 'Enabled — click to disable' : 'Disabled — click to enable'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(offer)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-chocolate transition hover:bg-caramel/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
                    aria-label={`Edit offer ${offer.code}`}
                  >
                    <Icon name="edit" className="h-4 w-4" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(offer)}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                    aria-label={`Delete offer ${offer.code}`}
                  >
                    <Icon name="trash" className="h-4 w-4" /> Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={Boolean(modal)}
        onClose={closeModal}
        title={modal?.mode === 'edit' ? `Edit Offer ${modal.offer.code}` : 'Add Offer'}
        description="Coupon codes are stored locally and validated live when a customer applies them in the cart."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="offer-form" loading={saving} icon="check">
              {modal?.mode === 'edit' ? 'Save Changes' : 'Create Offer'}
            </Button>
          </>
        }
      >
        <form id="offer-form" ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Coupon Code"
              name="code"
              required
              value={values.code}
              onChange={(event) => setField('code', event.target.value.toUpperCase())}
              error={errors.code}
              placeholder="e.g. SWEET20"
              maxLength={20}
              className="font-mono uppercase tracking-wider"
              hint="3–20 letters or digits, unique."
            />
            <Input
              label="Offer Name"
              name="name"
              required
              value={values.name}
              onChange={(event) => setField('name', event.target.value)}
              error={errors.name}
              placeholder="e.g. Sweet Twenty"
              maxLength={60}
            />
          </div>

          <Input
            label="Description"
            name="description"
            as="textarea"
            rows={2}
            required
            value={values.description}
            onChange={(event) => setField('description', event.target.value)}
            error={errors.description}
            placeholder="Shown with the offer on the home banner and in the cart."
            maxLength={160}
            hint={`${values.description.length}/160 characters (min 5).`}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Discount (%)"
              name="discountPercent"
              type="number"
              inputMode="numeric"
              required
              min="0"
              max="100"
              step="1"
              value={values.discountPercent}
              onChange={(event) => setField('discountPercent', event.target.value)}
              error={errors.discountPercent}
              hint="0–100. Active offers should be above 0%."
            />
            <Input
              label="Expiry Date"
              name="expiresAt"
              type="date"
              optionalTag
              value={values.expiresAt}
              onChange={(event) => setField('expiresAt', event.target.value)}
              error={errors.expiresAt}
              hint="Leave empty for no expiry. Past dates are shown as expired."
            />
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-beige bg-cream/40 p-3.5">
            <input
              type="checkbox"
              name="enabled"
              checked={values.enabled}
              onChange={(event) => setField('enabled', event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-chocolate"
            />
            <span>
              <span className="block text-sm font-semibold text-dark">Offer enabled</span>
              <span className="mt-0.5 block text-xs text-dark/60">
                Disabled offers are rejected in the cart with “This coupon is disabled.”
              </span>
            </span>
          </label>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this offer?"
        message={
          deleteTarget
            ? `Coupon ${deleteTarget.code} (${deleteTarget.discountPercent}% off) will be permanently removed. If it is currently applied in the cart, it will be removed automatically.`
            : ''
        }
        confirmLabel="Yes, delete offer"
        cancelLabel="Keep offer"
        tone="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </>
  );
}
