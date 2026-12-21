// Local inline-SVG icon set. Decorative icons are aria-hidden by default.

const ICON_PATHS = {
  heart:
    'M12 21s-6.7-4.35-9.33-7.1C.9 12.1 1.3 8.6 4.05 7.1c2-1.1 4.35-.45 5.95 1.3 1.6-1.75 3.95-2.4 5.95-1.3 2.75 1.5 3.15 5 1.38 6.8C18.7 16.65 12 21 12 21Z',
  heartFilled:
    'M12 21s-6.7-4.35-9.33-7.1C.9 12.1 1.3 8.6 4.05 7.1c2-1.1 4.35-.45 5.95 1.3 1.6-1.75 3.95-2.4 5.95-1.3 2.75 1.5 3.15 5 1.38 6.8C18.7 16.65 12 21 12 21Z',
  star: 'M12 3.6l2.6 5.27 5.82.85-4.21 4.1.99 5.8L12 16.88 6.8 19.62l.99-5.8-4.21-4.1 5.82-.85L12 3.6Z',
  cart: 'M3 4h2.2l2.1 10.4a2 2 0 0 0 2 1.6h7.5a2 2 0 0 0 1.95-1.55L20.5 8H6.1M9.5 20a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Zm8 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z',
  search: 'M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6Zm9.2 2.4-4.9-4.9',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c.6-3.8 3.3-5.6 7-5.6s6.4 1.8 7 5.6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  chevronDown: 'M6 9l6 6 6-6',
  chevronRight: 'M9 6l6 6-6 6',
  chevronLeft: 'M15 6l-6 6 6 6',
  arrowRight: 'M4 12h16m-6-6 6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M4 7h16M9 7V4.8h6V7m-8 0 1 12.2h8L17 7M10 11v5m4-5v5',
  edit: 'M4 20h4L19 9l-4-4L4 16v4Zm10-14 4 4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  alert: 'M12 3 2.8 19.5h18.4L12 3Zm0 6v5.5m0 3v.2',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-10.5V16m0-7.5v.2',
  eye: 'M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Zm9.5 2.7a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4Z',
  grid: 'M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  filter: 'M4 5h16l-6.2 7.6V19l-3.6-1.8v-4.6L4 5Z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 1.8',
  mail: 'M3.5 6h17v12h-17V6Zm.5.5 8 6.3 8-6.3',
  phone: 'M6.5 3.5h3l1.5 4-2 1.4a12 12 0 0 0 5.1 6.1l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2C10.6 19.1 4.9 13.4 4.5 5.7a2 2 0 0 1 2-2.2Z',
  mapPin: 'M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Zm0-8.2a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z',
  logout: 'M10 4H5v16h5M14 8l4 4-4 4m4-4H9',
  lock: 'M6.5 10.5h11v9h-11v-9Zm2-0V7.8a3.5 3.5 0 0 1 7 0v2.7M12 14v2.5',
  bell: 'M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.8h-15L6 16.5Zm4 3.3a2 2 0 0 0 4 0',
  truck: 'M3 6h11v10H3V6Zm11 3h4l3 3.2V16h-7V9Zm-8 10a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 6 19Zm11 0a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 17 19Z',
  home: 'M4 11.5 12 4l8 7.5V20h-5.5v-6h-5v6H4v-8.5Z',
  package: 'M12 3 4 7.2v9.6L12 21l8-4.2V7.2L12 3Zm-8 4.2 8 4.3 8-4.3M12 11.5V21',
  bag: 'M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c.5-3.2 2.8-4.8 6-4.8s5.5 1.6 6 4.8M16 4.6a3.4 3.4 0 0 1 0 6.6m2.5 3.3c1.7.6 2.8 2 3 4.5',
  tag: 'M4 12.5V4h8.5L20 11.5 12.5 19 4 12.5ZM8 8h.01',
  settings:
    'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Zm7.4-3.2c0 .5 0 1-.1 1.4l2 1.6-1.9 3.3-2.4-1a7.2 7.2 0 0 1-2.4 1.4l-.4 2.6h-3.8l-.4-2.6a7.2 7.2 0 0 1-2.4-1.4l-2.4 1L3.3 15l2-1.6a8 8 0 0 1 0-2.8l-2-1.6 1.9-3.3 2.4 1a7.2 7.2 0 0 1 2.4-1.4l.4-2.6h3.8l.4 2.6a7.2 7.2 0 0 1 2.4 1.4l2.4-1 1.9 3.3-2 1.6c.1.4.1.9.1 1.4Z',
  upload: 'M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 19h14',
  image: 'M4 5h16v14H4V5Zm2.5 10 3.5-3.5 2.7 2.7L15 12l3 3M8.5 9.5h.01',
  dashboard: 'M4 4h7v7H4V4Zm9 0h7v4.5h-7V4ZM4 13h7v7H4v-7Zm9-2.5h7V20h-7v-9.5Z',
  store: 'M4 9.5 5.5 4h13L20 9.5M4 9.5a2.2 2.2 0 0 0 4.4 0 2.2 2.2 0 0 0 4.4 0 2.2 2.2 0 0 0 4.4 0A2.2 2.2 0 0 0 20 9.5M5 11.5V20h14v-8.5M10 20v-5h4v5',
  sparkles: 'M12 3l1.7 4.6L18 9.3l-4.3 1.7L12 15.6l-1.7-4.6L6 9.3l4.3-1.7L12 3Zm6 10 .9 2.4 2.4.9-2.4.9L18 19.6l-.9-2.4-2.4-.9 2.4-.9L18 13ZM6 14l.8 2 2 .8-2 .8L6 19.6l-.8-2-2-.8 2-.8L6 14Z',
  cake: 'M5 20h14v-7.5H5V20Zm0-7.5c0-1.4 1.2-2.2 2.3-2.2 1.2 0 2.3.8 2.3 2.2 0-1.4 1.2-2.2 2.4-2.2s2.4.8 2.4 2.2c0-1.4 1.1-2.2 2.3-2.2S19 11.1 19 12.5M12 10.3V7.5M12 7.5c-1.2-.5-1.3-1.7-.3-2.8.8.9 1.2 1.9.3 2.8Z',
  leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14m-1 0c3-4 6.5-6.5 11-8.5M8 16c1.5-3 4-5 7-6.5',
  award: 'M12 15a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Zm-3.2 1.2L8 21l4-2 4 2-1-4.8',
  cupcake: 'M6.5 11.5h11L16 20H8l-1.5-8.5Zm1-1c-.5-2 1.2-3.2 2.2-2.5-.4-2 1.8-2.9 2.6-1.6.9-1.6 3.3-1.1 3.1.9 1.4.2 1.9 2 1.1 3.2',
  cookie: 'M12 21a9 9 0 1 1 8.7-11.2 3.2 3.2 0 0 1-4.2 4.1A3.3 3.3 0 0 1 12 21Zm-3-9h.01M12 8h.01M15.5 11h.01M12 14.5h.01M8.5 15h.01',
  bread: 'M4 12c0-3.4 3-5.6 6-4.6 1.5-1.5 4.5-1.5 5.5.3 2.8-.1 4.5 2 4.5 4.1 0 1.4-1 2.2-2 2.2H6c-1.2 0-2-1-2-2Zm5.5-3.2 2 3m1.5-1.5 2 3',
  croissant: 'M3 17c0-5 4.3-9.5 9-9.5 2.2 0 3.3 1.2 3.1 2.8 3.6-.3 5.9 2.7 5.9 6.7-1.9 1.7-4.6 1-6.3-.7-1.5 2-4.2 2.2-5.5.2C7.6 18.2 5 19 3 17Zm5.5-6.8c.8 1.6.9 3.3.3 4.8m5.8-5.2c.9 1.5 1 3.4.5 4.8',
  donut: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 7.5h.01M14.5 6.5h.01M17 10h.01M7 12.5h.01M15 16.5h.01M9 17h.01',
  dessert: 'M7 10h10l-1 9H8l-1-9Zm1 0c0-2 1.7-3.3 4-3.3s4 1.3 4 3.3M12 6.7V4m0 0c.6-.9 1.8-1 2.4-.2-.9.6-1.7.7-2.4.2Z',
  external: 'M14 4h6v6m0-6-9 9M18 14v5H5V6h5',
  instagram:
    'M7.5 3.5h9a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-9a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4Zm4.5 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5-.6h.01',
  facebook: 'M14.5 8.5H17V5h-2.5A3.5 3.5 0 0 0 11 8.5V11H8.5v3.5H11V21h3.5v-6.5h2.6l.4-3.5h-3V9.2c0-.4.3-.7.7-.7Z',
  twitter: 'M4 4l6.6 8.8L4.4 20h2.7l4.8-5.5L15.8 20H20l-6.9-9.2L19.4 4h-2.7l-4.3 5L8.2 4H4Z',
  youtube: 'M3.5 7.5c.2-1.2 1-1.8 2.1-2h12.8c1.1.2 1.9.8 2.1 2v9c-.2 1.2-1 1.8-2.1 2H5.6c-1.1-.2-1.9-.8-2.1-2v-9ZM10 9v6l5-3-5-3Z',
};

export function Icon({ name, className = 'w-5 h-5', size, strokeWidth = 1.8, filled = false, ...rest }) {
  const d = ICON_PATHS[name] || ICON_PATHS.info;
  const isFilled = filled || name === 'star' || name === 'heartFilled';
  const dims = size ? { width: size, height: size } : {};
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={className}
      fill={isFilled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={isFilled ? 0.8 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...dims}
      {...rest}
    >
      <path d={d} />
    </svg>
  );
}

export function HeartIcon(props) {
  return <Icon name="heart" {...props} />;
}
export function HeartFilledIcon(props) {
  return <Icon name="heartFilled" {...props} />;
}
export function StarIcon(props) {
  // progress 0..1 draws a partially filled star
  const { progress = 1, className = 'w-4 h-4', ...rest } = props;
  const pct = Math.max(0, Math.min(1, progress)) * 100;
  const id = `star-clip-${Math.round(pct)}`;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...rest}>
      <defs>
        <linearGradient id={id}>
          <stop offset={`${pct}%`} stopColor="currentColor" />
          <stop offset={`${pct}%`} stopColor="currentColor" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <path
        d={ICON_PATHS.star}
        fill={`url(#${id})`}
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogoMark({ className = 'w-10 h-10' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" fill="#472512" />
      <path d="M18 30 C18 22 26 18 32 18 C38 18 46 22 46 30 Z" fill="#F7F0E5" />
      <path d="M20 30 H44 L40 46 Q32 50 24 46 Z" fill="#D8B98C" />
      <circle cx="32" cy="15" r="4" fill="#F7F0E5" />
      <path d="M22 34 L42 34 M24 40 L40 40" stroke="#472512" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function StarRating({ rating = 0, className = 'w-4 h-4', showValue = true }) {
  const value = Number(rating) || 0;
  const stars = [1, 2, 3, 4, 5];
  return (
    <span
      role="img"
      className="inline-flex items-center gap-0.5 text-caramel"
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
    >
      {stars.map((s) => (
        <StarIcon key={s} progress={Math.max(0, Math.min(1, value - (s - 1)))} className={className} />
      ))}
      {showValue ? (
        <span className="ml-1 text-xs font-medium text-dark/70" aria-hidden="true">
          {value.toFixed(1)}
        </span>
      ) : null}
    </span>
  );
}

export default Icon;
