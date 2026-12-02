/** Brand logo (round badge, text included). Source: public/assets/logo.png; optimised sizes via `npm run optimize-images`. */
export default function Logo({ size = 56, priority = false }) {
  return (
    <img
      className="logo"
      src="/assets/logo-128.webp"
      srcSet="/assets/logo-128.webp 128w, /assets/logo-256.webp 256w"
      sizes={`${size}px`}
      width={size}
      height={size}
      alt="A1 Sivakasi Crackers logo"
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchpriority={priority ? 'high' : undefined}
    />
  );
}
