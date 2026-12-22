import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import { ROUTES } from '../../utils/constants.js';

const HIGHLIGHTS = [
  { icon: 'truck', label: 'Free delivery above Rs. 3,000' },
  { icon: 'leaf', label: 'Fresh ingredients, baked daily' },
  { icon: 'cake', label: 'Customizable celebration cakes' },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-cream via-[#FBF6EE] to-beige">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-caramel/30 blur-2xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-chocolate/10 blur-2xl" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-12 lg:py-20">
        <div className="text-center lg:text-left">
          <span className="pill bg-white/80 text-chocolate shadow-soft">
            <Icon name="sparkles" className="h-3.5 w-3.5" />
            Fresh from our oven since 2015
          </span>
          <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.1] text-dark sm:text-5xl xl:text-6xl">
            Freshly Baked Happiness, <span className="text-chocolate">Every Single Day!</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-dark/70 sm:text-lg lg:mx-0">
            Indulge in handcrafted cakes, buttery pastries, artisan breads and sweet treats — baked fresh
            every morning with real ingredients and a generous dash of love, delivered straight to your door.
          </p>

          <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            <Link to={ROUTES.SHOP} className="btn-primary btn-lg">
              <Icon name="bag" className="h-4 w-4" />
              Shop Now
            </Link>
            <Link to={ROUTES.CATEGORIES} className="btn-secondary btn-lg">
              <Icon name="grid" className="h-4 w-4" />
              Explore Our Menu
            </Link>
          </div>

          <ul className="mt-8 grid gap-2.5 text-left text-sm text-dark/75 sm:grid-cols-1 md:grid-cols-3 lg:gap-2">
            {HIGHLIGHTS.map((item) => (
              <li key={item.label} className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-chocolate shadow-soft">
                  <Icon name={item.icon} className="h-3.5 w-3.5" />
                </span>
                <span className="leading-snug">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-card">
            <picture className="contents">
              <source
                type="image/webp"
                srcSet="/assets/images/hero-chocolate-cake-640.webp 640w, /assets/images/hero-chocolate-cake-1024.webp 1024w, /assets/images/hero-chocolate-cake-1280.webp 1280w"
                sizes="(min-width: 1024px) 600px, (min-width: 640px) 512px, 92vw"
              />
              <img
                src="/assets/images/hero-chocolate-cake.jpg"
                alt="Chocolate celebration cake with berries and candles on a festive table"
                width="1323"
                height="1189"
                className="h-full w-full object-cover aspect-[6/5]"
                loading="eager"
                fetchpriority="high"
                decoding="async"
              />
            </picture>
          </div>

          <div className="absolute -bottom-4 left-3 flex items-center gap-3 rounded-2xl border border-beige bg-white/95 px-4 py-3 shadow-card backdrop-blur sm:left-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream text-chocolate">
              <Icon name="star" className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="font-heading text-lg font-bold text-dark">4.9 / 5</p>
              <p className="text-xs text-dark/70">Loved by local sweet tooths</p>
            </div>
          </div>

          <div className="absolute -top-3 right-2 hidden items-center gap-2 rounded-full border border-beige bg-white/95 px-4 py-2 text-xs font-semibold text-chocolate shadow-card sm:flex">
            <Icon name="clock" className="h-4 w-4" />
            Baked fresh this morning
          </div>
        </div>
      </div>
    </section>
  );
}
