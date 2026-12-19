import Breadcrumb from '../common/Breadcrumb.jsx';

/**
 * Reusable page banner with title, optional subtitle, breadcrumbs and optional actions.
 * variant: 'cream' (default) | 'chocolate'.
 */
export default function PageHeader({ title, subtitle, breadcrumbs, children, variant = 'cream' }) {
  const isDark = variant === 'chocolate';
  return (
    <section
      className={`relative overflow-hidden ${
        isDark
          ? 'bg-gradient-to-br from-chocolate to-dark text-white'
          : 'border-b border-beige bg-gradient-to-br from-cream via-[#FBF6EE] to-beige/70'
      }`}
    >
      <div
        className={`pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full ${
          isDark ? 'bg-caramel/20' : 'bg-caramel/25'
        }`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -bottom-28 left-1/4 h-56 w-56 rounded-full ${
          isDark ? 'bg-white/5' : 'bg-white/50'
        }`}
        aria-hidden="true"
      />
      <div className="container-page relative py-9 sm:py-12 lg:py-14">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <Breadcrumb items={breadcrumbs} light={isDark} className="mb-4" />
        ) : null}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h1
              className={`font-heading text-3xl font-bold leading-tight sm:text-4xl lg:text-[2.75rem] ${
                isDark ? 'text-white' : 'text-dark'
              }`}
            >
              {title}
            </h1>
            {subtitle ? (
              <p className={`mt-3 max-w-2xl text-sm leading-relaxed sm:text-base ${isDark ? 'text-cream/85' : 'text-dark/70'}`}>
                {subtitle}
              </p>
            ) : null}
          </div>
          {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
