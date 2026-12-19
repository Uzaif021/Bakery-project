import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';

const TONES = {
  chocolate: 'bg-chocolate/10 text-chocolate',
  caramel: 'bg-caramel/25 text-[#7a5a2e]',
  green: 'bg-emerald-100 text-emerald-800',
  blue: 'bg-sky-100 text-sky-800',
  red: 'bg-red-100 text-red-700',
  amber: 'bg-amber-100 text-amber-800',
};

export default function DashboardCard({ title, value, icon = 'dashboard', hint, tone = 'chocolate', to, linkLabel }) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-dark/55">{title}</p>
          <p className="mt-2 truncate font-heading text-2xl font-bold text-dark sm:text-3xl">{value}</p>
        </div>
        <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONES[tone] || TONES.chocolate}`}>
          <Icon name={icon} className="h-5 w-5" />
        </span>
      </div>
      {hint ? <p className="mt-3 text-xs leading-relaxed text-dark/60">{hint}</p> : null}
      {to && linkLabel ? (
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-chocolate">
          {linkLabel}
          <Icon name="arrowRight" className="h-3.5 w-3.5" />
        </span>
      ) : null}
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="card block p-5 transition hover:-translate-y-0.5 hover:border-caramel hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate"
      >
        {inner}
      </Link>
    );
  }
  return <div className="card p-5">{inner}</div>;
}
