import { Link } from 'react-router-dom';
import { Icon } from './Icons.jsx';

/**
 * Empty-state block. Action can be supplied as `action={{ label, to }}` or `onAction` + actionLabel.
 */
export default function EmptyState({
  icon = 'bag',
  title,
  message,
  action,
  children,
  className = '',
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-caramel/70 bg-white/70 text-center ${
        compact ? 'px-5 py-8' : 'px-6 py-12 sm:py-16'
      } ${className}`}
    >
      <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-cream text-chocolate">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      {title ? <h2 className="font-heading text-xl font-semibold text-dark sm:text-2xl">{title}</h2> : null}
      {message ? <p className="mt-2 max-w-md text-sm leading-relaxed text-dark/70">{message}</p> : null}
      {action && action.to ? (
        <Link to={action.to} className="btn-primary mt-6">
          {action.icon ? <Icon name={action.icon} className="h-4 w-4" /> : null}
          {action.label}
        </Link>
      ) : null}
      {children ? <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div> : null}
    </div>
  );
}
