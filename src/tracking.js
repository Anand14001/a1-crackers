// Central place for marketing events.
// TODO (Meta Pixel / Google Ads): fire conversion events here. No tracking IDs are included.
//   popup_open  -> e.g. fbq('track', 'InitiateCheckout');  gtag('event', 'lead_form_open');
//   lead_submit -> e.g. fbq('track', 'Lead');              gtag('event', 'conversion', { send_to: 'AW-XXXX/YYYY' });
export function track(event, data = {}) {
  if (import.meta.env.DEV) console.log('[track]', event, data);
  // window.fbq?.('track', ...);  window.gtag?.('event', ...);
}
