import { formatPKR } from '../../utils/pricing.js';
import { DEMO_DISCLOSURES } from '../../utils/constants.js';

/** Accessible SVG bar chart for the clearly labeled sample monthly sales data. */
export default function SalesChart({ data = [], title = 'Monthly Sales Overview' }) {
  if (!data.length) {
    return (
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-semibold text-dark">{title}</h2>
          <span className="pill bg-amber-100 text-amber-900">{DEMO_DISCLOSURES.chart}</span>
        </div>
        <p className="mt-6 text-center text-sm text-dark/70">No sample sales points available.</p>
      </div>
    );
  }

  const max = Math.max(...data.map((d) => Number(d.revenue) || 0), 1);
  const width = 640;
  const height = 240;
  const padding = { top: 18, right: 12, bottom: 34, left: 12 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const step = chartW / data.length;
  const barW = Math.min(34, step * 0.56);
  const peak = data.reduce((best, d) => (d.revenue > best.revenue ? d : best), data[0]);
  const total = data.reduce((sum, d) => sum + (Number(d.revenue) || 0), 0);

  const summary = `Sample data bar chart: monthly sales from ${data[0].month} (${formatPKR(data[0].revenue)}) to ${
    data[data.length - 1].month
  } (${formatPKR(data[data.length - 1].revenue)}). Peak month ${peak.month} at ${formatPKR(
    peak.revenue,
  )}. Total sample revenue ${formatPKR(total)}.`;

  return (
    <figure className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-semibold text-dark">{title}</h2>
        <span
          className="pill bg-amber-100 text-amber-900"
          title="Illustrative sample numbers — not derived from local orders"
        >
          {DEMO_DISCLOSURES.chart}
        </span>
      </div>
      <p className="mt-1 text-xs text-dark/70">
        Illustrative monthly figures for demonstration only. They are not calculated from your stored orders.
      </p>

      <div className="mt-4 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 w-full min-w-[520px]"
          role="img"
          aria-label={summary}
        >
          <title>{title} — sample data</title>
          <desc>{summary}</desc>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = padding.top + chartH - chartH * ratio;
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke="#E9DDCD"
                  strokeDasharray={ratio === 0 ? '0' : '4 5'}
                />
                <text x={width - padding.right} y={y - 4} textAnchor="end" fontSize="9" fill="#8a7565">
                  {ratio === 0 ? 'Rs. 0' : `${Math.round((max * ratio) / 1000)}k`}
                </text>
              </g>
            );
          })}
          {data.map((point, index) => {
            const value = Number(point.revenue) || 0;
            const barH = Math.max(2, (value / max) * chartH);
            const x = padding.left + index * step + (step - barW) / 2;
            const y = padding.top + chartH - barH;
            const isPeak = point === peak;
            return (
              <g key={point.month}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx="6"
                  fill={isPeak ? '#472512' : '#D8B98C'}
                  className="transition-opacity hover:opacity-80"
                >
                  <title>{`${point.month}: ${formatPKR(value)} (sample data)`}</title>
                </rect>
                <text
                  x={x + barW / 2}
                  y={height - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#5f4f42"
                >
                  {point.month}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption className="mt-2 grid grid-cols-2 gap-3 border-t border-beige pt-4 text-xs text-dark/70 sm:grid-cols-3">
        <div>
          <p className="font-semibold uppercase tracking-wide text-dark/70">Sample annual total</p>
          <p className="mt-0.5 font-heading text-base font-semibold text-dark">{formatPKR(total)}</p>
        </div>
        <div>
          <p className="font-semibold uppercase tracking-wide text-dark/70">Peak sample month</p>
          <p className="mt-0.5 font-heading text-base font-semibold text-dark">
            {peak.month} · {formatPKR(peak.revenue)}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="font-semibold uppercase tracking-wide text-dark/70">Source</p>
          <p className="mt-0.5">Static demo data (sample data)</p>
        </div>
      </figcaption>
    </figure>
  );
}
