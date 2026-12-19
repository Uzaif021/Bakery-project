import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import { useData } from '../../context/DataContext.jsx';
import { getActiveOffer } from '../../utils/orders.js';
import { getTodayLocalDate } from '../../utils/helpers.js';
import { ROUTES } from '../../utils/constants.js';

/** Promotional banner highlighting the first active, redeemable offer. */
export default function PromoBanner() {
  const { offers } = useData();
  const today = getTodayLocalDate();
  const offer = getActiveOffer(offers, today);
  const enabledCount = offers.filter((o) => o.enabled).length;

  return (
    <section className="bg-cream py-10 sm:py-12" aria-labelledby="promo-banner-heading">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-chocolate via-[#5C331A] to-[#3A2418] px-6 py-10 text-white shadow-card sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14 lg:py-12">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-caramel/25" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-white/5" aria-hidden="true" />

          <div className="relative max-w-2xl">
            <span className="pill bg-caramel text-dark">
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              Limited-time treat
            </span>
            <h2 id="promo-banner-heading" className="mt-4 font-heading text-3xl font-bold leading-tight sm:text-4xl">
              A Little Sweetness Goes a Long Way!
            </h2>
            {offer ? (
              <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
                Use code{' '}
                <span className="mx-1 inline-flex items-center rounded-lg border border-dashed border-caramel bg-white/10 px-2.5 py-0.5 font-mono text-sm font-bold tracking-wider text-caramel">
                  {offer.code}
                </span>{' '}
                to enjoy <span className="font-semibold text-white">{offer.discountPercent}% off</span> your
                merchandise subtotal. {offer.description}
              </p>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
                Explore our freshly baked range and find something sweet for every moment. Apply a demo
                coupon at checkout to brighten your order.
              </p>
            )}
          </div>

          <div className="relative mt-7 flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:mt-0 lg:flex-col lg:items-stretch">
            {offer ? (
              <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-center backdrop-blur">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-cream/70">Active offer</p>
                <p className="mt-0.5 font-heading text-2xl font-bold text-caramel">{offer.discountPercent}% OFF</p>
                <p className="text-xs text-cream/75">{offer.code}</p>
              </div>
            ) : null}
            <Link to={ROUTES.SHOP} className="btn-caramel btn-lg">
              <Icon name="bag" className="h-4 w-4" />
              Shop Now
            </Link>
            {enabledCount > 1 ? (
              <p className="text-center text-[11px] text-cream/60">
                {enabledCount} demo coupons available — one per order
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
