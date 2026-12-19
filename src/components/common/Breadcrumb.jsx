import { Link } from 'react-router-dom';
import { Icon } from './Icons.jsx';

/** items: Array<{ label: string, to?: string }>; the last item is the current page. */
export default function Breadcrumb({ items = [], className = '', light = false }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={`flex flex-wrap items-center gap-1.5 text-xs ${light ? 'text-white/75' : 'text-dark/60'}`}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 ? <Icon name="chevronRight" className="h-3.5 w-3.5 shrink-0" /> : null}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={`rounded transition hover:underline ${light ? 'hover:text-white' : 'hover:text-chocolate'}`}
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'font-medium' : ''}>
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
