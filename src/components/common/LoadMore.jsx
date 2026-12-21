import { Icon } from './Icons.jsx';

/** Accessible "Load More" button that announces how many results remain. */
export default function LoadMore({ remaining = 0, onClick, loading = false, label = 'Load More' }) {
  if (remaining <= 0) return null;
  return (
    <div className="mt-8 flex flex-col items-center gap-2">
      <button type="button" className="btn-secondary" onClick={onClick} disabled={loading}>
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-chocolate border-t-transparent" aria-hidden="true" />
        ) : (
          <Icon name="chevronDown" className="h-4 w-4" />
        )}
        {label}
      </button>
      <p className="text-xs text-dark/70" aria-live="polite">
        Showing more of {remaining} remaining {remaining === 1 ? 'result' : 'results'}
      </p>
    </div>
  );
}
