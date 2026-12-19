const STYLES = {
  Pending: 'bg-amber-100 text-amber-900 ring-amber-200',
  Confirmed: 'bg-sky-100 text-sky-900 ring-sky-200',
  Preparing: 'bg-violet-100 text-violet-900 ring-violet-200',
  'Out for Delivery': 'bg-indigo-100 text-indigo-900 ring-indigo-200',
  Delivered: 'bg-emerald-100 text-emerald-900 ring-emerald-200',
  Cancelled: 'bg-red-100 text-red-800 ring-red-200',
};

export default function OrderStatusBadge({ status, className = '' }) {
  const style = STYLES[status] || 'bg-beige text-dark ring-beige';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}
