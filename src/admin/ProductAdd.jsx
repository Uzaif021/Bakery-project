import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ProductForm from '../components/admin/ProductForm.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { ROUTES } from '../utils/constants.js';

/**
 * Add/edit product screen. `/admin/products/add` creates a product;
 * `/admin/products/add?edit=<productId>` reuses the same form in edit mode.
 */
export default function ProductAdd() {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const navigate = useNavigate();
  const toast = useToast();
  const { products, categories, addProduct, updateProduct } = useData();

  const editingProduct = editId ? products.find((p) => p.id === editId) || null : null;
  useDocumentTitle(editId ? 'Edit Product · Admin' : 'Add Product · Admin');

  if (editId && !editingProduct) {
    return (
      <>
        <EmptyState
          icon="cake"
          title="Product not found"
          message="The product you are trying to edit may have been deleted or the link is incorrect."
          action={{ label: 'Back to Products', to: ROUTES.ADMIN_PRODUCTS, icon: 'cake' }}
        />
      </>
    );
  }

  const handleSubmit = (payload) => {
    const result = editingProduct
      ? updateProduct(editingProduct.id, payload)
      : addProduct(payload);
    if (!result.ok) {
      if (result.error && !result.errors) toast.error(result.error);
      return result;
    }
    toast.success(
      editingProduct
        ? `${result.product.name} was updated.`
        : `${result.product.name} was added to the catalog.`,
    );
    navigate(ROUTES.ADMIN_PRODUCTS);
    return result;
  };

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to={ROUTES.ADMIN_PRODUCTS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-chocolate underline-offset-4 hover:underline"
          >
            <Icon name="chevronLeft" className="h-3.5 w-3.5" /> Back to Products
          </Link>
          <h1 className="mt-2 font-heading text-2xl font-bold text-dark sm:text-3xl">
            {editingProduct ? `Edit ${editingProduct.name}` : 'Add Product'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-dark/65">
            {editingProduct
              ? `Update the product details, pricing, stock or images. SKU ${editingProduct.sku} and creation date are kept.`
              : 'Create a new product for the storefront. Required fields are marked with an asterisk.'}
          </p>
        </div>
      </div>

      <div className="mt-5 max-w-4xl">
        <ProductForm
          key={editingProduct ? editingProduct.id : 'new'}
          product={editingProduct}
          categories={categories}
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.ADMIN_PRODUCTS)}
          submitLabel={editingProduct ? 'Save Changes' : 'Add Product'}
        />
      </div>
    </>
  );
}
