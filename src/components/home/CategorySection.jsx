import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import CategoryCard from '../products/CategoryCard.jsx';
import { useData } from '../../context/DataContext.jsx';
import { HOME_CATEGORY_SHORTCUTS, ROUTES } from '../../utils/constants.js';
import { resolveCategoryFilter } from '../../utils/catalog.js';

/** Home "Shop by Category" shortcuts. Each maps to the shop with the right filter preselected. */
export default function CategorySection() {
  const { categories, products } = useData();

  const shortcuts = HOME_CATEGORY_SHORTCUTS.map((shortcut) => {
    const ids = resolveCategoryFilter(shortcut.filter, categories);
    const count = products.filter((p) => ids.includes(p.categoryId)).length;
    return {
      ...shortcut,
      ids,
      count,
      category: {
        id: `shortcut-${shortcut.filter}`,
        name: shortcut.label,
        description: shortcut.description,
      },
      to: `${ROUTES.SHOP}?category=${encodeURIComponent(shortcut.filter)}`,
    };
  });

  return (
    <section className="py-10 sm:py-16 lg:py-20 bg-chocolate text-white" aria-labelledby="home-categories-heading">
      <div className="container-page">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div>
            <p className="eyebrow !text-caramel">Find your favourite</p>
            <h2 id="home-categories-heading" className="section-title mt-1.5 sm:mt-2 !text-white">
              Shop by Category
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-cream/80 sm:mt-2 sm:text-base">
              From show-stopping celebration cakes to everyday loaves, there is something freshly baked
              waiting for every craving.
            </p>
          </div>
          <Link
            to={ROUTES.CATEGORIES}
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-caramel underline-offset-4 hover:underline"
          >
            View all categories
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
          {shortcuts.map((item) => (
            <CategoryCard
              key={item.filter}
              category={item.category}
              count={item.count}
              to={item.to}
              icon={item.icon}
              compact
              variant="glass"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
