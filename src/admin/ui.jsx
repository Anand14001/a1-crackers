import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { STATUS_MAP } from './helpers.js';

/* ---------- toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setItems((s) => [...s, { id, message, type }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 left-0 right-0 z-[100] flex flex-col items-center gap-2 px-4 pointer-events-none" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} role="status" className={`pointer-events-auto max-w-md w-full sm:w-auto rounded-xl px-4 py-3 text-sm font-medium shadow-xl border ${t.type === 'error' ? 'bg-red-900 border-red-400/50 text-red-50' : 'bg-emerald-900 border-emerald-400/50 text-emerald-50'}`}>
            {t.type === 'error' ? '⚠️ ' : '✓ '}{t.message}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- confirm dialog ---------- */
export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) {
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="cf-title" className="w-full max-w-sm rounded-2xl border border-white/15 bg-maroon-900 p-5 shadow-2xl">
        <h3 id="cf-title" className="text-lg text-gold">{title}</h3>
        <p className="mt-2 text-sm text-white/80">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button ref={ref} type="button" onClick={onCancel} className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10">Cancel</button>
          <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); } }}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${danger ? 'bg-red-600 text-white hover:bg-red-500' : 'bg-gold text-maroon-950 hover:bg-gold-500'}`}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- small pieces ---------- */
export function Spinner({ className = '' }) {
  return <span className={`inline-block h-5 w-5 rounded-full border-2 border-gold border-t-transparent a1-spin ${className}`} role="status" aria-label="Loading" />;
}

export function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.new;
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-xl border border-red-400/40 bg-red-900/30 p-4 text-sm text-red-100">
      <p>{message}</p>
      {onRetry && <button type="button" onClick={onRetry} className="mt-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20">Try again</button>}
    </div>
  );
}

export const Card = ({ className = '', children }) => <div className={`rounded-2xl border border-white/10 bg-white/5 ${className}`}>{children}</div>;

export const inputCls = 'w-full rounded-lg border border-white/20 bg-black/30 px-3 py-2.5 text-sm placeholder-white/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold';
