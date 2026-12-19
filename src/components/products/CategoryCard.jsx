import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';

const ICON_BY_CATEGORY = {
  'cat-birthday-cakes': 'cake',
  'cat-wedding-cakes': 'cake',
  'cat-chocolate-cakes': 'cake',
  'cat-cupcakes': 'cupcake',
  'cat-cookies': 'cookie',
  'cat-donuts': 'donut',
  'cat-fresh-bread': 'bread',
  'cat-pastries': 'croissant',
  'cat-desserts': 'dessert',
  cakes: 'cake',
  bread: 'bread',
};

/**
 * Category tile with name, description, derived product count and a shop link.
 * `category` = { id, name, description }; `count` = number of products; `to` overrides shop URL.
 * `variant`: 'default' (white card) or 'glass' (transparent card for dark/brown sections).
 */
export default function CategoryCard({
  category,
  count = 0,
  to,
  icon,
  compact = false,
  variant = 'default',
  className = '',
}) {
  if (!category) return null;
  const href = to || `/shop?category=${encodeURIComponent(category.id)}`;
  const iconName = icon || ICON_BY_CATEGORY[category.id] || 'cake';
  const isGlass = variant === 'glass';

  return (
    <Link
      to={href}
      className={`group flex flex-col items-start rounded-2xl text-left transition duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
        isGlass
          ? 'border border-white/15 bg-white/10 shadow-soft backdrop-blur-sm hover:border-caramel/60 hover:bg-white/15 hover:shadow-card'
          : 'card hover:border-caramel hover:shadow-card'
      } ${compact ? 'p-4' : 'p-5 sm:p-6'} ${className}`}
      aria-label={`${category.name} — ${count} ${count === 1 ? 'product' : 'products'}`}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-2xl bg-cream text-chocolate transition group-hover:bg-caramel/40 ${
          compact ? 'h-11 w-11' : 'h-12 w-12'
        }`}
      >
        <Icon name={iconName} className={compact ? 'h-5 w-5' : 'h-6 w-6'} />
      </span>
      <h3
        className={`mt-3 font-heading font-semibold transition ${
          isGlass ? 'text-white' : 'text-dark group-hover:text-chocolate'
        } ${compact ? 'text-base' : 'text-lg'}`}
      >
        {category.name}
      </h3>
      <p
        className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
          isGlass ? 'text-cream/80' : 'text-dark/60'
        } ${compact ? 'min-h-[2rem]' : 'text-sm min-h-[2.5rem]'}`}
      >
        {category.description}
      </p>
      <div
        className={`mt-3 flex w-full items-center justify-between gap-2 text-xs font-semibold ${
          isGlass ? 'text-caramel' : 'text-chocolate'
        }`}
      >
        <span className={`pill !px-2.5 ${isGlass ? 'bg-white/10 text-cream/90' : 'bg-cream'}`}>
          {count} {count === 1 ? 'item' : 'items'}
        </span>
        <span className="inline-flex items-center gap-1 opacity-80 transition group-hover:opacity-100">
          Explore
          <Icon name="arrowRight" className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
