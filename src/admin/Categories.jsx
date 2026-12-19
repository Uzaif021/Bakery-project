import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../components/common/Modal.jsx';
import ConfirmModal from '../components/common/ConfirmModal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { validateCategoryForm } from '../utils/validation.js';
import { getCategoryProductCount } from '../utils/catalog.js';
import { ROUTES } from '../utils/constants.js';

export default function Categories() {
  useDocumentTitle('Categories · Admin');
  const { categories, products, addCategory, updateCategory, deleteCategory } = useData();
  const toast = useToast();
  const [modal, setModal] = useState(null); // { mode: 'add' | 'edit', category? }
  const [values, setValues] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [blockedCategory, setBlockedCategory] = useState(null);
  const formRef = useRef(null);

  const rows = [...categories]
    .map((category) => ({
      ...category,
      productCount: getCategoryProductCount(category.id, products),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const openAdd = () => {
    setValues({ name: '', description: '' });
    setErrors({});
    setFormError('');
    setModal({ mode: 'add' });
  };

  const openEdit = (category) => {
    setValues({ name: category.name, description: category.description });
    setErrors({});
    setFormError('');
    setModal({ mode: 'edit', category });
  };

  const closeModal = () => {
    if (saving) return;
    setModal(null);
  };

  const focusFirstInvalid = () => {
    setTimeout(() => {
      const first = formRef.current?.querySelector('[aria-invalid="true"]');
      if (first && typeof first.focus === 'function') first.focus();
    }, 0);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const editingId = modal?.mode === 'edit' ? modal.category.id : null;
    const validation = validateCategoryForm(values, categories, editingId);
    if (!validation.valid) {
      setErrors(validation.errors);
      setFormError('Please fix the highlighted fields.');
      focusFirstInvalid();
      return;
    }
    setSaving(true);
    const result =
      modal.mode === 'edit'
        ? updateCategory(modal.category.id, values)
        : addCategory(values);
    setSaving(false);
    if (!result.ok) {
      if (result.errors) setErrors(result.errors);
      setFormError(result.error || 'The category could not be saved.');
      focusFirstInvalid();
      return;
    }
    toast.success(
      modal.mode === 'edit'
        ? `Category “${result.category.name}” was updated.`
        : `Category “${result.category.name}” was added.`,
    );
    setModal(null);
  };

  const requestDelete = (category) => {
    const count = getCategoryProductCount(category.id, products);
    if (count > 0) {
      setBlockedCategory({ ...category, productCount: count });
      return;
    }
    setDeleteTarget(category);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = deleteCategory(deleteTarget.id);
    setDeleting(false);
    if (!result.ok) {
      toast.error(result.error || 'Could not delete this category.');
      setDeleteTarget(null);
      return;
    }
    toast.success(`Category “${deleteTarget.name}” was deleted.`);
    setDeleteTarget(null);
  };

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Catalog structure</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-dark sm:text-3xl">Categories</h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/65">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'} power the shop
            filters, the Categories page and home shortcuts. A category can only be deleted once it has no
            products.
          </p>
        </div>
        <Button onClick={openAdd} icon="plus" className="shrink-0">
          Add Category
        </Button>
      </div>

      {rows.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon="tag"
            title="No categories yet"
            message="Create your first category so products can be organised in the shop and on the home page."
          >
            <Button onClick={openAdd} icon="plus">
              Add Category
            </Button>
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((category) => (
            <li key={category.id} className="card flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-heading text-lg font-semibold text-dark">{category.name}</h2>
                  <p className="mt-0.5 font-mono text-[11px] text-dark/45">{category.id}</p>
                </div>
                <span
                  className={`pill shrink-0 ${
                    category.productCount > 0
                      ? 'bg-cream text-chocolate'
                      : 'bg-beige text-dark/60'
                  }`}
                >
                  {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
                </span>
              </div>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-dark/65">{category.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-beige pt-3.5">
                <Link
                  to={`${ROUTES.SHOP}?category=${encodeURIComponent(category.id)}`}
                  className="btn-ghost btn-sm"
                >
                  <Icon name="external" className="h-3.5 w-3.5" /> View in shop
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1.5 text-xs font-semibold text-chocolate transition hover:bg-caramel/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
                  aria-label={`Edit ${category.name}`}
                >
                  <Icon name="edit" className="h-4 w-4" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => requestDelete(category)}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  aria-label={`Delete ${category.name}`}
                >
                  <Icon name="trash" className="h-4 w-4" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Add / edit modal */}
      <Modal
        open={Boolean(modal)}
        onClose={closeModal}
        title={modal?.mode === 'edit' ? `Edit ${modal.category.name}` : 'Add Category'}
        description={
          modal?.mode === 'edit'
            ? 'The category ID and slug stay the same so existing products keep their assignment.'
            : 'New categories appear immediately in shop filters, the Categories page and product forms.'
        }
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="category-form" loading={saving} icon="check">
              {modal?.mode === 'edit' ? 'Save Changes' : 'Add Category'}
            </Button>
          </>
        }
      >
        <form id="category-form" ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}
          <Input
            label="Category Name"
            name="name"
            required
            value={values.name}
            onChange={(event) => {
              setValues((prev) => ({ ...prev, name: event.target.value }));
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              if (formError) setFormError('');
            }}
            error={errors.name}
            placeholder="e.g. Brownies"
            maxLength={40}
            hint="2–40 characters. Names must be unique."
          />
          <Input
            label="Description"
            name="description"
            as="textarea"
            rows={3}
            required
            value={values.description}
            onChange={(event) => {
              setValues((prev) => ({ ...prev, description: event.target.value }));
              if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              if (formError) setFormError('');
            }}
            error={errors.description}
            placeholder="A short description shown on category cards…"
            maxLength={200}
            hint={`${values.description.length}/200 characters (min 5).`}
          />
        </form>
      </Modal>

      {/* Delete blocked modal */}
      <ConfirmModal
        open={Boolean(blockedCategory)}
        title="Category cannot be deleted"
        message={
          blockedCategory
            ? `“${blockedCategory.name}” still has ${blockedCategory.productCount} assigned ${
                blockedCategory.productCount === 1 ? 'product' : 'products'
              }. Reassign or delete those products first, then try again.`
            : ''
        }
        confirmLabel="OK, got it"
        cancelLabel="Close"
        tone="primary"
        onConfirm={() => setBlockedCategory(null)}
        onCancel={() => setBlockedCategory(null)}
      />

      {/* Delete confirm modal */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this category?"
        message={
          deleteTarget
            ? `“${deleteTarget.name}” will be removed from shop filters, the Categories page and product forms. This cannot be undone.`
            : ''
        }
        confirmLabel="Yes, delete category"
        cancelLabel="Keep category"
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
