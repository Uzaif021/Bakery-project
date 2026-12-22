import { Link } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader.jsx';
import { Icon } from '../components/common/Icons.jsx';
import { useData } from '../context/DataContext.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { ROUTES } from '../utils/constants.js';

const VALUES = [
  {
    icon: 'heart',
    title: 'Made with Love',
    text: 'Every recipe starts with care and a genuine wish to make someone’s day a little sweeter.',
  },
  {
    icon: 'leaf',
    title: 'Honest Ingredients',
    text: 'Real butter, fresh cream, quality flour and proper chocolate — no shortcuts or fillers.',
  },
  {
    icon: 'sparkles',
    title: 'Craft & Consistency',
    text: 'We weigh, whisk and decorate by hand so every batch tastes as good as the last.',
  },
  {
    icon: 'users',
    title: 'Community First',
    text: 'We are proud to be a neighbourhood bakery that knows its regulars by name and by order.',
  },
];

const REASONS = [
  { icon: 'leaf', title: 'Fresh Ingredients', text: 'Locally sourced dairy, eggs and fruit, chosen fresh every week.' },
  { icon: 'award', title: 'Expert Bakers', text: 'A small team of trained pastry chefs who love what they do.' },
  { icon: 'sparkles', title: 'Premium Quality', text: 'Consistent recipes and careful finishing on every single bake.' },
  { icon: 'clock', title: 'Freshly Prepared', text: 'Baked in small batches each morning — never mass-produced or frozen.' },
  { icon: 'heart', title: 'Customer Satisfaction', text: 'Friendly advice, clear communication and a promise to put a smile on your face.' },
  { icon: 'cake', title: 'Made for Your Moments', text: 'Customizable celebration cakes for birthdays, weddings and everyday wins.' },
];

export default function About() {
  useDocumentTitle('About Us');
  const { settings } = useData();

  return (
    <>
      <PageHeader
        title="Our Story, Our Passion, Your Happiness."
        subtitle="Get to know the people, the kitchen and the simple beliefs behind Sweet Crumbs Bakery."
        breadcrumbs={[
          { label: 'Home', to: ROUTES.HOME },
          { label: 'About Us' },
        ]}
      />

      {/* Introduction */}
      <section className="section-pad bg-cream" aria-labelledby="about-intro-heading">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0">
            <p className="eyebrow">Welcome to {settings.bakeryName || 'Sweet Crumbs Bakery'}</p>
            <h2 id="about-intro-heading" className="section-title mt-2">
              A neighbourhood bakery with a big heart
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-dark/70 sm:text-base">
              {settings.tagline ||
                'Handcrafted cakes, pastries, and breads baked fresh with love every day.'}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-dark/70 sm:text-base">
              What began as a tiny family kitchen with one dependable oven has grown into a beloved local
              bakery. We still bake the same way we did on day one: in small batches, with real ingredients,
              and with a genuine belief that every celebration — big or small — deserves something delicious.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={ROUTES.SHOP} className="btn-primary">
                <Icon name="bag" className="h-4 w-4" /> Shop Our Bakes
              </Link>
              <Link to={ROUTES.CONTACT} className="btn-secondary">
                <Icon name="mail" className="h-4 w-4" /> Get in Touch
              </Link>
            </div>
          </div>

          <div className="relative min-w-0">
            <div className="overflow-hidden rounded-[2rem] border border-beige bg-white shadow-card">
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
            <div className="absolute -bottom-5 left-4 hidden items-center gap-3 rounded-2xl border border-beige bg-white px-4 py-3 shadow-card sm:flex">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cream text-chocolate">
                <Icon name="award" className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="font-heading text-base font-bold text-dark">A decade of baking</p>
                <p className="text-xs text-dark/70">Family-owned &amp; community loved</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our story */}
      <section className="section-pad bg-chocolate text-white" aria-labelledby="about-story-heading">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <p className="eyebrow text-center !text-[#C9A674]">How it all began</p>
            <h2 id="about-story-heading" className="section-title mt-2 text-center !text-white">
              Our Story
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-cream/85 sm:text-base">
              <p>
                Sweet Crumbs Bakery started in a sunlit family kitchen, where our founder baked birthday
                cakes for friends and neighbours. Word spread quickly — first for the rich chocolate fudge
                cake, then for the flaky pastries and the soft, milky bread that sold out before noon.
              </p>
              <p>
                Before long, the little kitchen could not keep up. With the support of family and regulars,
                we opened our first proper storefront and built a small team of bakers who share the same
                obsession with doing things properly. We still use those original family recipes, tested and
                retested until every bite is just right.
              </p>
              <p>
                Today we are proud to bake for birthdays, weddings, office treats and quiet Sunday mornings
                across the city. Every order is prepared fresh, packed with care and handed over with a
                smile — because to us, baking is simply another way of showing people they matter.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & vision */}
      <section className="section-pad bg-cream" aria-labelledby="mission-vision-heading">
        <div className="container-page">
          <h2 id="mission-vision-heading" className="sr-only">
            Mission and Vision
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            <article className="card flex h-full flex-col p-6 sm:p-8">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-chocolate">
                <Icon name="sparkles" className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-heading text-2xl font-bold text-dark">Our Mission</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-dark/70 sm:text-base">
                To turn everyday moments into sweet memories by baking honest, high-quality treats with real
                ingredients — and to make every customer feel welcomed, valued and looked after from the
                first hello to the final crumb.
              </p>
            </article>
            <article className="card flex h-full flex-col p-6 sm:p-8">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-chocolate">
                <Icon name="eye" className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-heading text-2xl font-bold text-dark">Our Vision</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-dark/70 sm:text-base">
                To be the neighbourhood bakery people think of first for every celebration — known for
                consistent quality, creative customization and warm service, while staying true to the
                small-batch, family-run craft that started it all.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Core values */}
      <section className="section-pad bg-white" aria-labelledby="values-heading">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">What guides us</p>
            <h2 id="values-heading" className="section-title mt-2">
              Our Core Values
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-dark/70 sm:text-base">
              Four simple values shape every recipe we bake and every conversation we have.
            </p>
          </div>
          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value) => (
              <article key={value.title} className="card h-full p-5">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream text-chocolate">
                  <Icon name={value.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-dark">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-dark/70">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Quality commitment + reasons */}
      <section className="section-pad bg-cream" aria-labelledby="quality-heading">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
            <div className="min-w-0">
              <p className="eyebrow">Our promise</p>
              <h2 id="quality-heading" className="section-title mt-2">
                Quality Commitment
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-dark/70 sm:text-base">
                Quality is not a slogan for us — it is a set of habits we follow every single morning. From
                checking the freshness of dairy and fruit to weighing each ingredient and tasting every
                batch, we take responsibility for what reaches your table.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-dark/75">
                {[
                  'No artificial preservatives or cheap substitutes',
                  'Small-batch baking so nothing sits on a shelf for days',
                  'Careful hygiene and packing for every order',
                  'Honest labels, clear pricing and friendly advice',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-caramel/40 text-chocolate">
                      <Icon name="check" className="h-3 w-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <h3 className="font-heading text-2xl font-bold text-dark">Reasons to Choose Sweet Crumbs</h3>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {REASONS.map((reason) => (
                  <div key={reason.title} className="flex gap-3 rounded-2xl border border-beige bg-white p-4">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-chocolate">
                      <Icon name={reason.icon} className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-heading text-base font-semibold text-dark">{reason.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-dark/70">{reason.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-chocolate to-dark px-6 py-7 text-center text-white sm:flex-row sm:text-left">
            <div>
              <h2 className="font-heading text-xl font-bold sm:text-2xl">Ready to taste the difference?</h2>
              <p className="mt-1 text-sm text-cream/80">
                Browse our freshly baked favourites or design a custom cake for your next celebration.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-center gap-2.5">
              <Link to={ROUTES.SHOP} className="btn-caramel">
                <Icon name="bag" className="h-4 w-4" /> Shop Now
              </Link>
              <Link to={ROUTES.FAQ} className="btn-outlineLight">
                Read FAQs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
