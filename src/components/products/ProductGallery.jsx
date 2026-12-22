import { useEffect, useState } from 'react';
import ProductImage from '../common/ProductImage.jsx';

export default function ProductGallery({ images = [], name = 'Product' }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
  }, [images]);

  const safeImages = Array.isArray(images) && images.length > 0 ? images : [''];
  const current = safeImages[Math.min(active, safeImages.length - 1)];

  return (
    <div>
      <ProductImage
        src={current}
        alt={`${name} — image ${Math.min(active, safeImages.length - 1) + 1} of ${safeImages.length}`}
        className="aspect-[4/3] w-full rounded-2xl border border-beige"
        sizes="(min-width: 1024px) 600px, (min-width: 640px) 560px, 92vw"
        loading="eager"
      />
      {safeImages.length > 1 ? (
        <div className="mt-3 flex flex-wrap gap-2" role="list" aria-label={`${name} image thumbnails`}>
          {safeImages.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              role="listitem"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1} of ${safeImages.length}`}
              aria-current={index === active ? 'true' : undefined}
              className={`overflow-hidden rounded-xl border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-chocolate ${
                index === active ? 'border-chocolate' : 'border-beige hover:border-caramel'
              }`}
            >
              <ProductImage
                src={src}
                alt=""
                className="aspect-[4/3] w-20 sm:w-24"
                sizes="96px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
