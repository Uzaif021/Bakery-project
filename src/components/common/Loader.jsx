export default function Loader({ label = 'Loading…', className = '', size = 'md' }) {
  const dims = size === 'sm' ? 'h-5 w-5 border-2' : size === 'lg' ? 'h-10 w-10 border-4' : 'h-7 w-7 border-[3px]';
  return (
    <div role="status" aria-live="polite" className={`inline-flex items-center gap-3 text-chocolate ${className}`}>
      <span
        className={`${dims} animate-spin rounded-full border-chocolate/25 border-t-chocolate`}
        aria-hidden="true"
      />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4">
      <Loader label={label} size="lg" />
    </div>
  );
}
