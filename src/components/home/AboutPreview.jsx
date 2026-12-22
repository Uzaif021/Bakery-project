import { Link } from 'react-router-dom';
import { Icon } from '../common/Icons.jsx';
import { ROUTES } from '../../utils/constants.js';

const POINTS = [
  'Small-batch baking with real butter, fresh cream and premium chocolate',
  'Customizable celebration cakes for birthdays, weddings and every milestone',
  'Warm, friendly service and reliable doorstep delivery',
];

export default function AboutPreview() {
  return (
    <section className="section-pad bg-white" aria-labelledby="about-preview-heading">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="relative order-2 lg:order-1">
          <div className="overflow-hidden rounded-[2rem] border border-beige bg-cream shadow-card">
            <picture className="contents">
              <source
                type="image/webp"
                srcSet="/assets/images/bakery-story-640.webp 640w, /assets/images/bakery-story-1024.webp 1024w, /assets/images/bakery-story-1280.webp 1280w"
                sizes="(min-width: 1024px) 600px, (min-width: 640px) 640px, 92vw"
              />
              <img
                src="/assets/images/bakery-story.jpg"
                alt="Rustic sourdough bread, pastries and steaming coffee on a wooden bakery table"
                width="1422"
                height="1106"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover aspect-[4/3]"
              />
            </picture>
          </div>
          <div className="absolute -bottom-5 right-3 hidden items-center gap-3 rounded-2xl border border-beige bg-white px-4 py-3 shadow-card sm:flex lg:right-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream text-chocolate">
              <Icon name="award" className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="font-heading text-base font-bold text-dark">A decade of baking</p>
              <p className="text-xs text-dark/70">Family-owned &amp; community loved</p>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="eyebrow">Our little bakery</p>
          <h2 id="about-preview-heading" className="section-title mt-2">
            Made with Love, Baked with Passion
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-dark/70 sm:text-base">
            Sweet Crumbs Bakery began as a tiny family kitchen with one well-loved oven and a simple belief:
            every celebration deserves something genuinely delicious. Today we bake every cake, loaf and
            pastry fresh each morning using time-honoured recipes and carefully sourced ingredients.
          </p>
          <ul className="mt-5 space-y-2.5">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-dark/75">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-caramel/40 text-chocolate">
                  <Icon name="check" className="h-3 w-3" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <Link to={ROUTES.ABOUT} className="btn-primary mt-7">
            Discover Our Story
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
