import { forwardRef, useId } from 'react';

/**
 * Accessible form control supporting input, textarea and select.
 * Renders a label, optional hint, and inline error wired with aria-describedby/aria-invalid.
 */
const Input = forwardRef(function Input(
  {
    label,
    id,
    name,
    error,
    hint,
    required = false,
    optionalTag = false,
    as = 'input',
    options,
    rows = 3,
    className = '',
    containerClassName = '',
    children,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const inputId = id || `${name || 'field'}-${autoId.replace(/:/g, '')}`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;
  const inputClasses = ['field-input', error ? 'field-input-error' : '', className].filter(Boolean).join(' ');
  const a11y = {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
  };

  let control;
  if (as === 'textarea') {
    control = (
      <textarea
        ref={ref}
        id={inputId}
        name={name}
        rows={rows}
        className={inputClasses}
        {...a11y}
        {...rest}
      />
    );
  } else if (as === 'select') {
    control = (
      <select ref={ref} id={inputId} name={name} className={inputClasses} {...a11y} {...rest}>
        {children}
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : null}
      </select>
    );
  } else {
    control = (
      <input ref={ref} id={inputId} name={name} className={inputClasses} {...a11y} {...rest} />
    );
  }

  return (
    <div className={containerClassName}>
      {label ? (
        <label htmlFor={inputId} className="field-label">
          {label}
          {required ? (
            <span className="ml-0.5 text-red-700" aria-hidden="true">
              *
            </span>
          ) : optionalTag ? (
            <span className="ml-1 text-xs font-normal text-dark/70">(optional)</span>
          ) : null}
        </label>
      ) : null}
      {control}
      {hint ? (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});

export default Input;

/** Adds aria-invalid/aria-describedby to a plain control (e.g. inside custom layouts). */
export function fieldA11y(error, hintId) {
  return {
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': [error ? hintId : null].filter(Boolean).join(' ') || undefined,
  };
}
