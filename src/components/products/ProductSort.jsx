import { useId } from 'react';
import { SORT_OPTIONS } from '../../utils/constants.js';

export default function ProductSort({ value = 'featured', onChange, count, total }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-dark/65" aria-live="polite">
        {typeof count === 'number' ? (
          <>
            Showing <span className="font-semibold text-dark">{count}</span>
            {typeof total === 'number' ? (
              <>
                {' '}
                of <span className="font-semibold text-dark">{total}</span>
              </>
            ) : null}{' '}
            {count === 1 ? 'product' : 'products'}
          </>
        ) : null}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="whitespace-nowrap text-sm font-medium text-dark/70">
          Sort by
        </label>
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="field-input !w-auto min-w-[11rem] !py-2 pr-8"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
