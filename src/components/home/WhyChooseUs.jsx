import { Icon } from '../common/Icons.jsx';

const REASONS = [
  {
    title: 'Fresh Ingredients',
    icon: 'leaf',
    description: 'Real butter, fresh cream, farm eggs and premium couverture chocolate — never shortcuts.',
  },
  {
    title: 'Expert Bakers',
    icon: 'award',
    description: 'Our small team of passionate pastry chefs brings years of training to every recipe.',
  },
  {
    title: 'Premium Quality',
    icon: 'sparkles',
    description: 'Carefully sourced ingredients and consistent recipes you can trust with every order.',
  },
  {
    title: 'Freshly Prepared',
    icon: 'clock',
    description: 'We bake in small batches every morning, so everything reaches you oven-fresh.',
  },
  {
    title: 'Customer Satisfaction',
    icon: 'heart',
    description: 'Friendly service, clear communication and a promise to make every sweet moment special.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-10 sm:py-16 lg:py-20 bg-chocolate text-white" aria-labelledby="why-choose-heading">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow !text-caramel">The Sweet Crumbs difference</p>
          <h2 id="why-choose-heading" className="section-title mt-1.5 sm:mt-2 !text-white">
            Why Choose Us
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-cream/80 sm:mt-3 sm:text-base">
            Five simple promises behind every cake, pastry and loaf that leaves our kitchen.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-5 lg:gap-4">
          {REASONS.map((reason, index) => (
            <article
              key={reason.title}
              className="flex h-full items-start gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-soft backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-caramel/60 hover:bg-white/15 hover:shadow-card sm:flex-col sm:gap-0 sm:p-5"
            >
              <div className="flex shrink-0 items-center justify-between sm:w-full">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream text-chocolate sm:h-12 sm:w-12">
                  <Icon name={reason.icon} className="h-5 w-5 sm:h-6 sm:w-6" />
                </span>
                <span className="hidden font-heading text-2xl font-bold text-caramel sm:inline" aria-hidden="true">
                  0{index + 1}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading text-base font-semibold text-white sm:mt-4 sm:text-lg">{reason.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-cream/80 sm:mt-2">{reason.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
