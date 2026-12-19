import { Icon } from './Icons.jsx';

/**
 * Persistent banner shown when browser storage is unavailable (the app still works in memory, but
 * changes cannot be saved). Not dismissible by design.
 */
export default function StorageBanner({ title = 'Storage unavailable', message, extraMessages = [] }) {
  if (!message && extraMessages.length === 0) return null;
  return (
    <div
      role="alert"
      className="relative z-[65] border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-amber-950"
    >
      <div className="container-page flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-start sm:gap-3">
        <span className="inline-flex items-center gap-2 font-semibold">
          <Icon name="alert" className="h-4 w-4 shrink-0" />
          {title}
        </span>
        <span className="text-amber-900">{message}</span>
        {extraMessages.length > 0 ? (
          <span className="text-xs text-amber-800">{extraMessages.join(' ')}</span>
        ) : null}
      </div>
    </div>
  );
}
