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
    <section className="section-pad bg-chocolate text-white" aria-labelledby="why-choose-heading">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow !text-caramel">The Sweet Crumbs difference</p>
          <h2 id="why-choose-heading" className="section-title mt-2 !text-white">
            Why Choose Us
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-cream/80 sm:text-base">
            Five simple promises behind every cake, pastry and loaf that leaves our kitchen.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          {REASONS.map((reason, index) => (
            <article
              key={reason.title}
              className="flex h-full flex-col rounded-2xl border border-white/15 bg-white/10 p-5 shadow-soft backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-caramel/60 hover:bg-white/15 hover:shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-chocolate">
                  <Icon name={reason.icon} className="h-6 w-6" />
                </span>
                <span className="font-heading text-2xl font-bold text-caramel" aria-hidden="true">
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-4 font-heading text-lg font-semibold text-white">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/80">{reason.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
