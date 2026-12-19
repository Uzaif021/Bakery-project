import { Icon } from './Icons.jsx';

const STYLES = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    icon: 'text-emerald-700',
    iconName: 'check',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: 'text-red-700',
    iconName: 'alert',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    icon: 'text-amber-700',
    iconName: 'alert',
  },
  info: {
    container: 'border-beige bg-cream text-dark',
    icon: 'text-chocolate',
    iconName: 'info',
  },
};

function ToastItem({ toast, onDismiss }) {
  const style = STYLES[toast.type] || STYLES.info;
  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-card ${style.container}`}
    >
      <Icon name={style.iconName} className={`mt-0.5 h-5 w-5 shrink-0 ${style.icon}`} />
      <p className="flex-1 text-sm leading-relaxed break-words">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="-mr-1 -mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-current/70 transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
        aria-label="Dismiss notification"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function ToastViewport({ toasts = [], onDismiss }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-end gap-2 px-3 pb-3 sm:px-5 sm:pb-5">
      <div aria-live="polite" className="flex w-full flex-col items-end gap-2">
        {toasts
          .filter((t) => t.type !== 'error')
          .map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
          ))}
      </div>
      <div aria-live="assertive" className="flex w-full flex-col items-end gap-2">
        {toasts
          .filter((t) => t.type === 'error')
          .map((toast) => (
            <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
          ))}
      </div>
    </div>
  );
}
