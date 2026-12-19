import { useEffect, useState } from 'react';

const PLACEHOLDER_SRC = '/assets/images/placeholder.svg';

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

  return (
    <div className={`relative overflow-hidden bg-cream ${className}`}>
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
    </div>
  );
}
