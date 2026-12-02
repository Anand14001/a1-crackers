import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, toQuery } from './api.js';
import { SCHEMES, STATUSES, fmtDateTime, isFollowUpDue, telHref, waHref } from './helpers.js';
import { Card, ConfirmDialog, ErrorBox, Spinner, StatusBadge, inputCls, useToast } from './ui.jsx';
import { useAuth } from './auth.js';
import LeadDrawer from './LeadDrawer.jsx';

const chip = (on) => `rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${on ? 'border-gold bg-gold text-maroon-950' : 'border-white/20 text-white/80 hover:bg-white/10'}`;
const iconBtn = 'inline-flex items-center justify-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold no-underline';

function StatusSelect({ lead, onChange }) {
  return (
    <select aria-label={`Status for ${lead.name}`} value={lead.status} onChange={(e) => onChange(lead, e.target.value)}
      className="rounded-lg border border-white/20 bg-black/30 px-2 py-1.5 text-xs focus:border-gold focus:outline-none">
      {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  );
}

function Actions({ lead, onView, onArchive, onRestore }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <a href={telHref(lead.phone)} className={`${iconBtn} bg-sky-600 text-white`} aria-label={`Call ${lead.name}`}>📞 Call</a>
      <a href={waHref(lead)} target="_blank" rel="noopener noreferrer" className={`${iconBtn} bg-green-600 text-white`} aria-label={`WhatsApp ${lead.name}`}>💬 WhatsApp</a>
      <button type="button" onClick={() => onView(lead)} className={`${iconBtn} border border-white/25 hover:bg-white/10`}>View</button>
      {lead.isArchived
        ? <button type="button" onClick={() => onRestore(lead)} className={`${iconBtn} border border-white/25 hover:bg-white/10`}>Restore</button>
        : <button type="button" onClick={() => onArchive(lead)} className={`${iconBtn} border border-red-400/40 text-red-200 hover:bg-red-900/30`} aria-label={`Archive ${lead.name}`}>🗂 Archive</button>}
    </div>
  );
}

const sourceOf = (l) => [l.utm_campaign, l.utm_source].filter(Boolean).join(' · ') || (l.ctaSource ? `site: ${l.ctaSource}` : 'direct');

export default function Leads() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { refreshNew } = useAuth();
  const [sp, setSp] = useSearchParams();

  const f = {
    q: sp.get('q') || '',
    status: (sp.get('status') || '').split(',').filter(Boolean),
    scheme: (sp.get('scheme') || '').split(',').filter(Boolean),
    from: sp.get('from') || '', to: sp.get('to') || '',
    followUpDue: sp.get('followUpDue') === 'true',
    archived: sp.get('archived') === 'true',
    sort: sp.get('sort') || 'createdAt', order: sp.get('order') || 'desc',
    page: Number(sp.get('page')) || 1,
  };
  const qs = toQuery({ ...f, limit: 20 });
  const keepQs = sp.toString() ? `?${sp.toString()}` : '';

  const patchParams = useCallback((patch) => {
    const next = { ...f, page: 1, ...patch };
    const s = toQuery({ q: next.q, status: next.status, scheme: next.scheme, from: next.from, to: next.to, followUpDue: next.followUpDue, archived: next.archived, sort: next.sort === 'createdAt' ? '' : next.sort, order: next.order === 'desc' ? '' : next.order, page: next.page > 1 ? next.page : '' });
    setSp(s, { replace: true });
  }, [f, setSp]); // eslint-disable-line react-hooks/exhaustive-deps

  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(new Set());
  const [confirm, setConfirm] = useState(null);
  const [search, setSearch] = useState(f.q);
  const [showFilters, setShowFilters] = useState(false);
  const reqId = useRef(0);

  const load = useCallback(() => {
    const my = ++reqId.current;
    setLoading(true); setErr('');
    api(`/leads?${qs}`).then((r) => { if (my === reqId.current) { setData(r); setSelected(new Set()); } })
      .catch((e) => { if (my === reqId.current) setErr(e.message); })
      .finally(() => { if (my === reqId.current) setLoading(false); });
  }, [qs]);
  useEffect(load, [load]);

  // debounce the search box
  useEffect(() => {
    if (search === f.q) return undefined;
    const t = setTimeout(() => patchParams({ q: search }), 350);
    return () => clearTimeout(t);
  }, [search]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (arr, v) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const items = data?.items || [];

  const changeStatus = async (lead, status) => {
    const prev = data;
    setData({ ...data, items: items.map((l) => (l._id === lead._id ? { ...l, status } : l)) });
    try { await api(`/leads/${lead._id}`, { method: 'PATCH', body: { status } }); toast(`${lead.name} → ${STATUSES.find((s) => s.value === status).label}`); refreshNew(); }
    catch (e) { setData(prev); toast(e.message, 'error'); }
  };
  const archive = (lead) => setConfirm({ title: 'Archive this lead?', message: `${lead.name} (${lead.phone}) will move to the archive. You can restore it anytime.`, label: 'Archive', run: async () => { await api(`/leads/${lead._id}`, { method: 'DELETE' }); toast('Lead archived'); load(); refreshNew(); } });
  const restore = async (lead) => { try { await api(`/leads/${lead._id}/restore`, { method: 'POST' }); toast('Lead restored'); load(); refreshNew(); } catch (e) { toast(e.message, 'error'); } };
  const bulk = (action, status) => {
    const ids = [...selected];
    const run = async () => { try { const r = await api('/leads/bulk', { method: 'POST', body: { ids, action, status } }); toast(`${r.modified} lead${r.modified === 1 ? '' : 's'} updated`); load(); refreshNew(); } catch (e) { toast(e.message, 'error'); } };
    if (action === 'archive') setConfirm({ title: `Archive ${ids.length} leads?`, message: 'They move to the archive and can be restored.', label: 'Archive', run });
    else run();
  };
  const openLead = (lead) => nav(`/admin/leads/${lead._id}${keepQs}`);
  const exportCsv = () => { window.location.href = `/api/admin/leads/export?${toQuery({ ...f, page: '' })}`; };
  const allSelected = items.length > 0 && items.every((l) => selected.has(l._id));
  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(items.map((l) => l._id)));
  const toggleOne = (lid) => setSelected((s) => { const n = new Set(s); if (n.has(lid)) n.delete(lid); else n.add(lid); return n; });
  const activeFilters = f.status.length + f.scheme.length + (f.from ? 1 : 0) + (f.to ? 1 : 0) + (f.followUpDue ? 1 : 0) + (f.archived ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-xl text-gold">{f.archived ? 'Archived leads' : 'Leads'} {data && <span className="text-sm font-normal text-white/50">({data.total})</span>}</h1>
        <button type="button" onClick={exportCsv} className="rounded-full border border-gold/60 px-4 py-2 text-xs font-bold text-gold hover:bg-gold/10">⬇ Export CSV</button>
      </div>

      <div className="flex gap-2">
        <input type="search" className={inputCls} placeholder="Search name, phone or address…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search leads" />
        <button type="button" onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} className={`${chip(showFilters || activeFilters > 0)} shrink-0`}>Filters{activeFilters ? ` (${activeFilters})` : ''}</button>
      </div>

      <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Quick filters">
        <button type="button" className={chip(f.status.length === 0 && !f.followUpDue && !f.archived)} onClick={() => patchParams({ status: [], followUpDue: false, archived: false })}>All</button>
        <button type="button" className={chip(f.status.includes('new'))} onClick={() => patchParams({ status: toggle(f.status, 'new'), archived: false })}>🔔 New</button>
        <button type="button" className={chip(f.followUpDue)} onClick={() => patchParams({ followUpDue: !f.followUpDue })}>⏰ Follow-up due</button>
        <button type="button" className={chip(f.archived)} onClick={() => patchParams({ archived: !f.archived })}>🗂 Archive</button>
      </div>

      {showFilters && (
        <Card className="space-y-3 p-3">
          <div>
            <p className="mb-1.5 text-xs text-white/60">Status</p>
            <div className="flex flex-wrap gap-1.5">{STATUSES.map((s) => <button key={s.value} type="button" className={chip(f.status.includes(s.value))} onClick={() => patchParams({ status: toggle(f.status, s.value) })}>{s.label}</button>)}</div>
          </div>
          <div>
            <p className="mb-1.5 text-xs text-white/60">Scheme</p>
            <div className="flex flex-wrap gap-1.5">{SCHEMES.map((s) => <button key={s} type="button" className={chip(f.scheme.includes(String(s)))} onClick={() => patchParams({ scheme: toggle(f.scheme, String(s)) })}>₹{s}</button>)}</div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:max-w-md">
            <label className="text-xs text-white/60">From<input type="date" className={`${inputCls} mt-1`} value={f.from} onChange={(e) => patchParams({ from: e.target.value })} /></label>
            <label className="text-xs text-white/60">To<input type="date" className={`${inputCls} mt-1`} value={f.to} onChange={(e) => patchParams({ to: e.target.value })} /></label>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2 text-white/70">Sort
              <select className="rounded-lg border border-white/20 bg-black/30 px-2 py-1.5" value={f.sort} onChange={(e) => patchParams({ sort: e.target.value })}>
                <option value="createdAt">Date</option><option value="name">Name</option><option value="scheme">Scheme</option><option value="status">Status</option><option value="followUpDate">Follow-up date</option>
              </select>
            </label>
            <button type="button" className={chip(false)} onClick={() => patchParams({ order: f.order === 'desc' ? 'asc' : 'desc' })}>{f.order === 'desc' ? '↓ Newest first' : '↑ Oldest first'}</button>
            {activeFilters > 0 && <button type="button" className="text-gold underline" onClick={() => { setSearch(''); setSp({}, { replace: true }); }}>Clear all</button>}
          </div>
        </Card>
      )}

      {selected.size > 0 && (
        <div className="sticky top-14 z-30 flex flex-wrap items-center gap-2 rounded-xl border border-gold/50 bg-maroon-800 p-2.5 shadow-lg" role="region" aria-label="Bulk actions">
          <span className="text-sm font-semibold text-gold">{selected.size} selected</span>
          {!f.archived && (
            <select aria-label="Set status for selected" defaultValue="" onChange={(e) => { if (e.target.value) { bulk('status', e.target.value); e.target.value = ''; } }} className="rounded-lg border border-white/20 bg-black/30 px-2 py-1.5 text-xs">
              <option value="" disabled>Set status…</option>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          )}
          {f.archived
            ? <button type="button" onClick={() => bulk('restore')} className={`${iconBtn} border border-white/25`}>Restore</button>
            : <button type="button" onClick={() => bulk('archive')} className={`${iconBtn} border border-red-400/40 text-red-200`}>Archive</button>}
          <button type="button" onClick={() => setSelected(new Set())} className="ml-auto text-xs underline">Clear</button>
        </div>
      )}

      {err && <ErrorBox message={err} onRetry={load} />}
      {loading && !data && <div className="flex justify-center py-16"><Spinner className="!h-8 !w-8" /></div>}

      {data && (
        <div className={loading ? 'opacity-60 transition' : 'transition'} aria-busy={loading}>
          {items.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="text-3xl">📭</p>
              <p className="mt-2 font-semibold">No leads found</p>
              <p className="text-sm text-white/60">{activeFilters || f.q ? 'Try clearing some filters.' : 'New sign-ups from the landing page will appear here.'}</p>
            </Card>
          ) : (
            <>
              {/* desktop table */}
              <div className="hidden overflow-hidden rounded-2xl border border-white/10 md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-black/30 text-xs uppercase text-white/60">
                    <tr>
                      <th className="w-10 p-3"><input type="checkbox" aria-label="Select all" checked={allSelected} onChange={toggleAll} /></th>
                      <th className="p-3">Name / Phone</th><th className="p-3">Scheme</th><th className="p-3">Address</th><th className="p-3">Status</th><th className="p-3">Source</th><th className="p-3">Created (IST)</th><th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((l) => (
                      <tr key={l._id} className={`border-t border-white/10 align-top ${l.status === 'new' ? 'bg-gold/10 shadow-[inset_4px_0_0_#FFD84D]' : 'hover:bg-white/5'}`}>
                        <td className="p-3"><input type="checkbox" aria-label={`Select ${l.name}`} checked={selected.has(l._id)} onChange={() => toggleOne(l._id)} /></td>
                        <td className="p-3">
                          <button type="button" onClick={() => openLead(l)} className="text-left font-semibold hover:text-gold">{l.name}</button>
                          {l.status === 'new' && <span className="a1-pulse ml-2 rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-maroon-950">NEW</span>}
                          <div className="text-xs text-white/60">{l.phone}{l.submissionCount > 1 && <span className="ml-1 text-gold">· ×{l.submissionCount}</span>}</div>
                        </td>
                        <td className="p-3 font-semibold">₹{l.scheme}</td>
                        <td className="max-w-[200px] p-3 text-xs text-white/70"><span className="line-clamp-2">{l.address}</span></td>
                        <td className="p-3"><StatusSelect lead={l} onChange={changeStatus} />{isFollowUpDue(l) && <div className="mt-1 text-[11px] text-orange-300">⏰ follow-up due</div>}</td>
                        <td className="p-3 text-xs text-white/70">{sourceOf(l)}</td>
                        <td className="whitespace-nowrap p-3 text-xs text-white/70">{fmtDateTime(l.createdAt)}</td>
                        <td className="p-3"><Actions lead={l} onView={openLead} onArchive={archive} onRestore={restore} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* mobile cards */}
              <ul className="space-y-3 md:hidden">
                {items.map((l) => (
                  <li key={l._id} className={`rounded-2xl border p-3.5 ${l.status === 'new' ? 'border-gold bg-gold/10' : 'border-white/10 bg-white/5'}`}>
                    <div className="flex items-start gap-3">
                      <input type="checkbox" className="mt-1.5 h-4 w-4" aria-label={`Select ${l.name}`} checked={selected.has(l._id)} onChange={() => toggleOne(l._id)} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => openLead(l)} className="truncate text-left text-base font-semibold">{l.name}</button>
                          {l.status === 'new' && <span className="a1-pulse rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-maroon-950">NEW</span>}
                        </div>
                        <p className="text-sm text-white/70">{l.phone} · <span className="font-semibold text-gold">₹{l.scheme}</span>{l.submissionCount > 1 && <span> · ×{l.submissionCount}</span>}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-white/60">{l.address}</p>
                        <p className="mt-1 text-[11px] text-white/45">{fmtDateTime(l.createdAt)} · {sourceOf(l)}</p>
                      </div>
                      <StatusBadge status={l.status} />
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <StatusSelect lead={l} onChange={changeStatus} />
                      {isFollowUpDue(l) && <span className="text-[11px] text-orange-300">⏰ follow-up due</span>}
                    </div>
                    <div className="mt-3"><Actions lead={l} onView={openLead} onArchive={archive} onRestore={restore} /></div>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex items-center justify-between text-sm">
                <button type="button" disabled={f.page <= 1} onClick={() => patchParams({ page: f.page - 1 })} className={chip(false)}>← Prev</button>
                <span className="text-white/60">Page {data.page} of {data.pages}</span>
                <button type="button" disabled={f.page >= data.pages} onClick={() => patchParams({ page: f.page + 1 })} className={chip(false)}>Next →</button>
              </div>
            </>
          )}
        </div>
      )}

      {id && <LeadDrawer id={id} onClose={() => nav(`/admin/leads${keepQs}`)} onChanged={() => { load(); refreshNew(); }} />}
      {confirm && <ConfirmDialog title={confirm.title} message={confirm.message} confirmLabel={confirm.label} danger onCancel={() => setConfirm(null)} onConfirm={async () => { try { await confirm.run(); } catch (e) { toast(e.message, 'error'); } setConfirm(null); }} />}
    </div>
  );
}
