import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import './admin.css';
import { api, setUnauthorizedHandler } from './api.js';
import { ErrorBox, Spinner, ToastProvider, inputCls, useToast } from './ui.jsx';
import { AuthCtx, useAuth } from './auth.js';
import Overview from './Overview.jsx';
import Leads from './Leads.jsx';

function useNoIndex() {
  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots'; m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    const prev = document.title;
    document.title = 'A1 Admin';
    return () => { m.remove(); document.title = prev; };
  }, []);
}

/* ---------- login ---------- */
function Login() {
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={loc.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr('');
    try {
      const r = await api('/login', { method: 'POST', body: form });
      setUser(r.admin);
      nav(loc.state?.from || '/admin', { replace: true });
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-maroon-950 via-maroon-900 to-maroon-950">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-gold/30 bg-black/30 p-6 shadow-2xl backdrop-blur">
        <img src="/assets/logo-128.webp" alt="" width="72" height="72" className="mx-auto h-[72px] w-[72px]" />
        <h1 className="mt-3 text-center text-2xl font-bold text-gold">A1 Admin</h1>
        <p className="text-center text-sm text-white/70">Sign in to manage your leads</p>
        <label className="mt-5 block text-xs font-medium text-white/80">Email
          <input className={`${inputCls} mt-1`} type="email" autoComplete="username" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="mt-3 block text-xs font-medium text-white/80">Password
          <input className={`${inputCls} mt-1`} type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        {err && <p role="alert" className="mt-3 rounded-lg bg-red-900/50 px-3 py-2 text-sm text-red-100">{err}</p>}
        <button type="submit" disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-gold to-gold-600 px-4 py-3 font-bold text-maroon-950 shadow-lg">
          {busy ? <><Spinner className="!h-4 !w-4 !border-maroon-950 !border-t-transparent" /> Signing in…</> : 'Sign in'}
        </button>
      </form>
    </div>
  );
}

/* ---------- change password ---------- */
function ChangePassword({ onClose }) {
  const toast = useToast();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (f.newPassword !== f.confirm) return setErr('New passwords do not match');
    setBusy(true); setErr('');
    try {
      await api('/change-password', { method: 'POST', body: { currentPassword: f.currentPassword, newPassword: f.newPassword } });
      toast('Password updated');
      onClose();
    } catch (e2) { setErr(e2.message); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-white/15 bg-maroon-900 p-5 shadow-2xl">
        <h3 className="text-lg text-gold">Change password</h3>
        {[['currentPassword', 'Current password', 'current-password'], ['newPassword', 'New password (min 8 characters)', 'new-password'], ['confirm', 'Confirm new password', 'new-password']].map(([k, label, ac]) => (
          <label key={k} className="mt-3 block text-xs text-white/80">{label}
            <input className={`${inputCls} mt-1`} type="password" autoComplete={ac} required minLength={k === 'currentPassword' ? 1 : 8} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          </label>
        ))}
        {err && <p role="alert" className="mt-3 text-sm text-red-300">{err}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-white/20 px-4 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={busy} className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-maroon-950">{busy ? 'Saving…' : 'Update'}</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- layout ---------- */
function Layout({ children }) {
  const { user, setUser, newCount } = useAuth();
  const toast = useToast();
  const [pw, setPw] = useState(false);
  const [menu, setMenu] = useState(false);
  const logout = async () => { try { await api('/logout', { method: 'POST' }); } catch { /* ignore */ } setUser(null); toast('Signed out'); };
  const tab = ({ isActive }) => `relative rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-gold text-maroon-950' : 'text-white/80 hover:bg-white/10'}`;
  return (
    <div className="min-h-screen bg-gradient-to-br from-maroon-950 via-maroon-900 to-maroon-950 pb-16">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-maroon-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-2.5 sm:px-4">
          <Link to="/admin" className="flex items-center gap-2 font-bold text-gold">
            <img src="/assets/logo-128.webp" alt="" width="32" height="32" className="h-8 w-8" /> <span className="hidden sm:inline">A1 Admin</span>
          </Link>
          <nav className="flex flex-1 items-center gap-1" aria-label="Admin">
            <NavLink to="/admin" end className={tab}>Overview</NavLink>
            <NavLink to="/admin/leads" className={tab}>
              Leads
              {newCount > 0 && <span className="a1-pulse ml-1.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white" title={`${newCount} new leads`}>{newCount}</span>}
            </NavLink>
          </nav>
          <div className="relative">
            <button type="button" onClick={() => setMenu((m) => !m)} aria-haspopup="menu" aria-expanded={menu} className="rounded-full border border-white/20 px-3 py-1.5 text-xs">Account ▾</button>
            {menu && (
              <div role="menu" className="absolute right-0 mt-2 w-56 rounded-xl border border-white/15 bg-maroon-900 p-1 shadow-xl">
                <p className="truncate px-3 py-2 text-xs text-white/60">{user.email}</p>
                <button role="menuitem" type="button" onClick={() => { setMenu(false); setPw(true); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10">Change password</button>
                <button role="menuitem" type="button" onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-300 hover:bg-white/10">Log out</button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-4 sm:px-4">{children}</main>
      {pw && <ChangePassword onClose={() => setPw(false)} />}
    </div>
  );
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="flex min-h-screen items-center justify-center bg-maroon-950"><Spinner className="!h-8 !w-8" /></div>;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />;
  return <Layout>{children}</Layout>;
}

export default function AdminApp() {
  useNoIndex();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newCount, setNewCount] = useState(0);
  const [bootErr, setBootErr] = useState('');

  const refreshNew = useCallback(async () => {
    try { const r = await api('/stats'); setNewCount(r.stats.newLeads); } catch { /* badge is best-effort */ }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null)); // auto-logout on any 401
    api('/me').then((r) => setUser(r.admin)).catch((e) => { if (e.status !== 401) setBootErr(e.message); }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    refreshNew();
    const t = setInterval(refreshNew, 60000);
    return () => clearInterval(t);
  }, [user, refreshNew]);

  if (bootErr) return <div className="min-h-screen bg-maroon-950 p-6"><ErrorBox message={bootErr} onRetry={() => window.location.reload()} /></div>;

  return (
    <div className="admin-root bg-maroon-950">
      <ToastProvider>
        <AuthCtx.Provider value={{ user, setUser, loading, newCount, refreshNew }}>
          <Routes>
            <Route path="login" element={<Login />} />
            <Route path="/" element={<Protected><Overview /></Protected>} />
            <Route path="leads" element={<Protected><Leads /></Protected>} />
            <Route path="leads/:id" element={<Protected><Leads /></Protected>} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </AuthCtx.Provider>
      </ToastProvider>
    </div>
  );
}
