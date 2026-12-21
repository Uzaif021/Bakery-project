import { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import CategoryCard from '../components/products/CategoryCard.jsx';
import QuickViewModal from '../components/products/QuickViewModal.jsx';
import { useData } from '../context/DataContext.jsx';
import { ROUTES } from '../utils/constants.js';
import { getCategoryProductCount } from '../utils/catalog.js';
import useDocumentTitle from '../hooks/useDocumentTitle.js';

export default function Categories() {
  useDocumentTitle('Shop by Category');
  const { categories, products } = useData();
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const sorted = [...categories].sort((a, b) => a.name.localeCompare(b.name));
  const categoriesWithProducts = sorted.filter((c) => getCategoryProductCount(c.id, products) > 0);
  const emptyCategories = sorted.filter((c) => getCategoryProductCount(c.id, products) === 0);

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Browse everything we bake, from celebration cakes and cupcakes to daily breads and pastries. Pick a category to see matching treats in the shop."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'Categories' },
        ]}
      />

      <section className="section-pad bg-cream">
        <div className="container-page">
          {categories.length === 0 ? (
            <div className="card px-6 py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-dark">No categories yet</h2>
              <p className="mt-2 text-sm text-dark/70">Categories added in the admin panel will appear here.</p>
            </div>
          ) : (
            <>
              <h2 className="sr-only">All categories</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {categoriesWithProducts.map((category) => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    count={getCategoryProductCount(category.id, products)}
                    to={`${ROUTES.SHOP}?category=${encodeURIComponent(category.id)}`}
                  />
                ))}
              </div>

              {emptyCategories.length > 0 ? (
                <div className="mt-10">
                  <h2 className="font-heading text-lg font-semibold text-dark">More categories</h2>
                  <p className="mt-1 text-sm text-dark/70">
                    These categories do not have any products available right now.
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {emptyCategories.map((category) => (
                      <CategoryCard
                        key={category.id}
                        category={category}
                        count={0}
                        to={`${ROUTES.SHOP}?category=${encodeURIComponent(category.id)}`}
                        compact
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </>
  );
}
