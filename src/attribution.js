// Captures ad attribution once per browser session (first page load) and persists it in sessionStorage.
const KEY = 'a1_attribution';
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export function captureAttribution() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const params = new URLSearchParams(window.location.search);
    const data = { referrer: document.referrer || '', landingUrl: window.location.origin + window.location.pathname + window.location.search };
    UTM.forEach((k) => { const v = params.get(k); if (v) data[k] = v.slice(0, 200); });
    sessionStorage.setItem(KEY, JSON.stringify(data));
  } catch { /* storage blocked – attribution is best-effort */ }
}

export function getAttribution() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}
