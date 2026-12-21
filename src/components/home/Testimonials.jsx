import { Icon, StarRating } from '../common/Icons.jsx';
import { sampleTestimonials } from '../../data/testimonials.js';
import { DEMO_DISCLOSURES } from '../../utils/constants.js';

function initials(name) {
  return String(name || '')
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function Testimonials() {
  return (
    <section className="section-pad bg-cream" aria-labelledby="testimonials-heading">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Sweet words</p>
          <h2 id="testimonials-heading" className="section-title mt-2">
            What Our Customers Say
          </h2>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-caramel/70 bg-white/80 px-4 py-1.5 text-xs font-medium text-dark/70">
            <Icon name="info" className="h-3.5 w-3.5 text-chocolate" />
            {DEMO_DISCLOSURES.testimonials}
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sampleTestimonials.map((item) => (
            <figure key={item.id} className="card flex h-full flex-col p-5">
              <StarRating rating={item.rating} showValue={false} />
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-dark/75">
                &ldquo;{item.text}&rdquo;
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-beige pt-4">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-chocolate font-heading text-sm font-bold text-white"
                >
                  {initials(item.name)}
                </span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold text-dark">{item.name}</span>
                  <span className="block text-xs text-dark/70">{item.location} · Sample review</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
