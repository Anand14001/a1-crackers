import { useEffect, useState } from 'react';
import { SCHEMES, WHATSAPP_LEAD_URL, WHATSAPP_REDIRECT_DELAY_MS } from '../config.js';
import { useModalA11y } from '../hooks.js';
import { track } from '../tracking.js';
import { getAttribution } from '../attribution.js';

/**
 * POSTs the lead to the API (stored in MongoDB). Resolves only after the server confirms the DB write;
 * throws an Error (with optional .fieldErrors) otherwise. UTM params / referrer / landing URL captured on
 * first page load are merged in automatically.
 */
export async function submitLead(data) {
  let res;
  try {
    res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...getAttribution(), ...data }),
    });
  } catch {
    throw new Error('Network error. Please check your connection and try again.');
  }
  let body = null;
  try { body = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok || !body?.success) {
    const err = new Error(body?.message || 'Something went wrong. Please try again or call us.');
    err.fieldErrors = body?.errors;
    err.status = res.status;
    throw err;
  }
  return body;
}

const PHONE_RE = /^[6-9]\d{9}$/;
const validate = (v) => {
  const e = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your name';
  if (!PHONE_RE.test(v.phone)) e.phone = 'Enter a valid 10-digit mobile number';
  if (v.address.trim().length < 5) e.address = 'Please enter your address';
  if (!v.scheme) e.scheme = 'Please select a scheme';
  return e;
};

export default function LeadModal({ onClose, source }) {
  const ref = useModalA11y(true, onClose);
  const [v, setV] = useState({ name: '', phone: '', address: '', scheme: '' });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success
  const [apiError, setApiError] = useState('');
  const [hp, setHp] = useState(''); // honeypot: real users never see or fill this

  // After success, send the visitor to WhatsApp with the prefilled message.
  useEffect(() => {
    if (status !== 'success') return;
    const t = setTimeout(() => { window.location.href = WHATSAPP_LEAD_URL; }, WHATSAPP_REDIRECT_DELAY_MS);
    return () => clearTimeout(t);
  }, [status]);

  const set = (k) => (e) => {
    let val = e.target.value;
    if (k === 'phone') val = val.replace(/\D/g, '').slice(0, 10);
    const next = { ...v, [k]: val };
    setV(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k) => () => { setTouched((t) => ({ ...t, [k]: true })); setErrors(validate(v)); };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'submitting') return; // never double-submit
    const errs = validate(v);
    setErrors(errs);
    setTouched({ name: true, phone: true, address: true, scheme: true });
    if (Object.keys(errs).length) {
      ref.current.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      return;
    }
    setStatus('submitting'); setApiError('');
    try {
      await submitLead({ name: v.name.trim(), phone: v.phone, address: v.address.trim(), scheme: v.scheme, source, website: hp });
      // Meta Pixel / Google Ads hook: fires only after the server confirmed the save (see tracking.js)
      track('lead_submit', { scheme: v.scheme, source });
      setStatus('success');
    } catch (e2) {
      if (e2.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...e2.fieldErrors }));
        setTouched({ name: true, phone: true, address: true, scheme: true });
      }
      setApiError(e2.message || 'Something went wrong. Please try again or call us.');
      setStatus('idle');
    }
  };

  const err = (k) => touched[k] && errors[k];
  const busy = status === 'submitting';

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className="modal" role="dialog" aria-modal="true" aria-labelledby="lead-title">
        <button type="button" className="modal-x" onClick={onClose} aria-label="Close form">×</button>
        {status === 'success' ? (
          <div className="success" role="status">
            <div className="success-icon" aria-hidden="true">🎆</div>
            <h2 id="lead-title">Thank you!</h2>
            <p>Our team will call you shortly 🎆</p>
            <p className="wa-note">Opening WhatsApp to confirm…</p>
            <a className="btn btn-wa btn-block" data-autofocus href={WHATSAPP_LEAD_URL}>Continue on WhatsApp</a>
            <button type="button" className="link-btn" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <h2 id="lead-title">Join A1 Sivakasi Diwali Saving Plan</h2>
            <p className="modal-sub">Fill in your details and we will call you back.</p>

            <input type="text" name="website" className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />

            <label className="field">
              <span>Name</span>
              <input name="name" type="text" autoComplete="name" value={v.name} onChange={set('name')} onBlur={blur('name')} disabled={busy} aria-invalid={!!err('name')} aria-describedby="e-name" data-autofocus placeholder="Your name" />
              <em id="e-name" className="err" role="alert">{err('name')}</em>
            </label>

            <label className="field">
              <span>Contact Number</span>
              <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={v.phone} onChange={set('phone')} onBlur={blur('phone')} disabled={busy} aria-invalid={!!err('phone')} aria-describedby="e-phone" placeholder="10-digit mobile number" />
              <em id="e-phone" className="err" role="alert">{err('phone')}</em>
            </label>

            <label className="field">
              <span>Address</span>
              <textarea name="address" rows="3" autoComplete="street-address" value={v.address} onChange={set('address')} onBlur={blur('address')} disabled={busy} aria-invalid={!!err('address')} aria-describedby="e-address" placeholder="Your delivery address" />
              <em id="e-address" className="err" role="alert">{err('address')}</em>
            </label>

            <label className="field">
              <span>Select Your Scheme</span>
              <select name="scheme" value={v.scheme} onChange={set('scheme')} onBlur={blur('scheme')} disabled={busy} aria-invalid={!!err('scheme')} aria-describedby="e-scheme">
                <option value="" disabled>Select Your Scheme</option>
                {SCHEMES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <em id="e-scheme" className="err" role="alert">{err('scheme')}</em>
            </label>

            {apiError && <p className="err api-err" role="alert">{apiError}</p>}
            <button type="submit" className="btn btn-block" disabled={busy}>
              {busy ? (<><span className="spinner" aria-hidden="true" /> Submitting…</>) : 'Submit & Get Callback'}
            </button>
            <p className="note">🔒 We'll never spam you.</p>
          </form>
        )}
      </div>
    </div>
  );
}
