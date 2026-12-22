import { useEffect, useState } from 'react';

const PLACEHOLDER_SRC = '/assets/images/placeholder.svg';
const PRODUCT_JPG_PATTERN = /^\/assets\/images\/products\/([a-z0-9-]+)\.jpe?g$/i;
const DEFAULT_SIZES = '(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw';

function getProductWebpSrcSet(src) {
  if (typeof src !== 'string') return null;
  const match = src.match(PRODUCT_JPG_PATTERN);
  if (!match) return null;
  const base = `/assets/images/products/${match[1]}`;
  return `${base}-400.webp 400w, ${base}-800.webp 800w`;
}

/**
 * Product image with a graceful local fallback. Uses `object-cover` by default; pass
 * `fit="contain"` for illustrations that should never be cropped.
 */
export default function ProductImage({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  fit = 'cover',
  loading = 'lazy',
  width,
  height,
  sizes,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const finalSrc = !failed && src ? src : PLACEHOLDER_SRC;
  const objectFit = failed || !src || fit === 'contain' ? 'object-contain' : 'object-cover';
  const webpSrcSet = failed ? null : getProductWebpSrcSet(src);
  const image = (
    <img
      src={finalSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      width={width}
      height={height}
      sizes={sizes}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={`h-full w-full ${objectFit} ${imgClassName}`}
    />
  );

  return (
    <div className={`relative overflow-hidden bg-cream ${className}`}>
      {webpSrcSet ? (
        <picture className="contents">
          <source type="image/webp" srcSet={webpSrcSet} sizes={sizes || DEFAULT_SIZES} />
          {image}
        </picture>
      ) : (
        image
      )}
    </div>
  );
}
