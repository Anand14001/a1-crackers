import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api.js';
import { STATUSES } from './helpers.js';
import { Card, ErrorBox, Spinner } from './ui.jsx';

function Stat({ label, value, to, accent, sub }) {
  const body = (
    <Card className={`p-4 h-full ${accent ? 'border-gold/60 bg-gold/10' : ''} ${to ? 'hover:bg-white/10 transition' : ''}`}>
      <p className="text-xs uppercase tracking-wide text-white/60">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${accent ? 'text-gold' : ''}`}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-white/50">{sub}</p>}
    </Card>
  );
  return to ? <Link to={to} className="block no-underline">{body}</Link> : body;
}

function DailyChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const W = 600, H = 160, pad = 4, bw = (W - pad * 2) / data.length;
  const fmt = (k) => new Date(`${k}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const total = data.reduce((a, b) => a + b.count, 0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full" role="img" aria-label={`Leads per day for the last 30 days, ${total} in total`}>
        {[0, 0.5, 1].map((t) => <line key={t} x1="0" x2={W} y1={H - t * (H - 14)} y2={H - t * (H - 14)} stroke="rgba(255,255,255,.1)" />)}
        {data.map((d, i) => {
          const h = (d.count / max) * (H - 14);
          return (
            <g key={d.date}>
              <rect x={pad + i * bw + 1.5} y={H - h} width={bw - 3} height={Math.max(h, d.count ? 2 : 0)} rx="2" fill="#FFD84D" opacity={i === data.length - 1 ? 1 : 0.8}>
                <title>{`${fmt(d.date)}: ${d.count} lead${d.count === 1 ? '' : 's'}`}</title>
              </rect>
              {d.count > 0 && bw > 14 && <text x={pad + i * bw + bw / 2} y={H - h - 3} textAnchor="middle" fontSize="9" fill="#fff">{d.count}</text>}
            </g>
          );
        })}
        <text x="0" y={H + 15} fontSize="10" fill="rgba(255,255,255,.6)">{fmt(data[0].date)}</text>
        <text x={W} y={H + 15} fontSize="10" textAnchor="end" fill="rgba(255,255,255,.6)">{fmt(data[data.length - 1].date)}</text>
      </svg>
    </figure>
  );
}

function BarList({ rows, total, linkFor }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ul className="space-y-2">
      {rows.map((r) => {
        const row = (
          <div className="flex items-center gap-2 text-sm">
            <span className="w-28 shrink-0 truncate text-white/80">{r.label}</span>
            <span className="h-3 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-gradient-to-r from-gold-600 to-gold" style={{ width: `${(r.count / max) * 100}%` }} /></span>
            <span className="w-14 shrink-0 text-right tabular-nums">{r.count}<span className="text-xs text-white/40"> {total ? `${Math.round((r.count / total) * 100)}%` : ''}</span></span>
          </div>
        );
        return <li key={r.label}>{linkFor ? <Link to={linkFor(r)} className="block no-underline hover:opacity-80">{row}</Link> : row}</li>;
      })}
    </ul>
  );
}

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(() => { setErr(''); api('/stats').then((r) => setStats(r.stats)).catch((e) => setErr(e.message)); }, []);
  useEffect(load, [load]);

  if (err) return <ErrorBox message={err} onRetry={load} />;
  if (!stats) return <div className="flex justify-center py-20"><Spinner className="!h-8 !w-8" /></div>;
  const s = stats;
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <h1 className="text-xl text-gold">Overview</h1>
        <button type="button" onClick={load} className="rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10">↻ Refresh</button>
      </div>
      {s.newLeads > 0 && (
        <Link to="/admin/leads?status=new" className="a1-pulse flex items-center justify-between rounded-2xl border border-gold bg-gold/15 p-4 no-underline">
          <span className="font-semibold text-gold">🔔 {s.newLeads} new lead{s.newLeads === 1 ? '' : 's'} waiting for a call</span>
          <span className="text-sm text-gold">View →</span>
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <Stat label="Total leads" value={s.total} to="/admin/leads" />
        <Stat label="Today" value={s.today} sub={`${s.last30Days} in 30 days`} />
        <Stat label="This week" value={s.last7Days} />
        <Stat label="Converted" value={s.converted} sub={`${s.conversionRate}% conversion`} />
        <Stat label="Follow-ups due" value={s.followUpsDue} to="/admin/leads?followUpDue=true" accent={s.followUpsDue > 0} />
      </div>
      <Card className="p-4">
        <h2 className="mb-2 text-sm text-white/80">Leads per day (last 30 days)</h2>
        <DailyChart data={s.daily} />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="mb-3 text-sm text-white/80">By scheme</h2>
          <BarList total={s.total} rows={Object.entries(s.byScheme).map(([k, v]) => ({ label: `Scheme ${k}`, count: v, key: k }))} linkFor={(r) => `/admin/leads?scheme=${r.key}`} />
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 text-sm text-white/80">By status</h2>
          <BarList total={s.total} rows={STATUSES.map((st) => ({ label: st.label, count: s.byStatus[st.value] || 0, key: st.value }))} linkFor={(r) => `/admin/leads?status=${r.key}`} />
        </Card>
      </div>
      <Card className="p-4">
        <h2 className="mb-3 text-sm text-white/80">By campaign (utm_campaign)</h2>
        {s.byCampaign.length ? <BarList total={s.total} rows={s.byCampaign.map((c) => ({ label: c.campaign, count: c.count }))} /> : <p className="text-sm text-white/50">No data yet.</p>}
      </Card>
    </div>
  );
}
