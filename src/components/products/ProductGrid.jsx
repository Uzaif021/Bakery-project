import ProductCard from './ProductCard.jsx';
import EmptyState from '../common/EmptyState.jsx';

export default function ProductGrid({
  products = [],
  onQuickView,
  layout = 'grid',
  emptyTitle = 'No products found',
  emptyMessage = 'Try adjusting your search or filters to discover more treats.',
  emptyAction,
  className = '',
}) {
  if (!products.length) {
    return (
      <EmptyState
        icon="search"
        title={emptyTitle}
        message={emptyMessage}
        action={emptyAction}
      />
    );
  }

  if (layout === 'list') {
    return (
      <div className={`flex flex-col gap-4 ${className}`}>
        {products.map((product) => (
          <ProductCard key={product.id} product={product} onQuickView={onQuickView} layout="list" />
        ))}
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
      ))}
    </div>
  );
}
