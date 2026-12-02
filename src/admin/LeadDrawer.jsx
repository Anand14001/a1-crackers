import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import { SCHEMES, STATUSES, fmtDateTimeFull, telHref, toDateInput, waHref } from './helpers.js';
import { ConfirmDialog, ErrorBox, Spinner, inputCls, useToast } from './ui.jsx';

export default function LeadDrawer({ id, onClose, onChanged }) {
  const toast = useToast();
  const [lead, setLead] = useState(null);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const hydrate = (l) => { setLead(l); setForm({ name: l.name, phone: l.phone, address: l.address, scheme: String(l.scheme), status: l.status, followUpDate: toDateInput(l.followUpDate) }); };
  const load = useCallback(() => { setErr(''); setLead(null); api(`/leads/${id}`).then((r) => hydrate(r.lead)).catch((e) => setErr(e.message)); }, [id]);
  useEffect(load, [load]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !confirm && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose, confirm]);

  const dirty = lead && form && (form.name !== lead.name || form.phone !== lead.phone || form.address !== lead.address || form.scheme !== String(lead.scheme) || form.status !== lead.status || form.followUpDate !== toDateInput(lead.followUpDate));

  const save = async () => {
    setSaving(true);
    try {
      const r = await api(`/leads/${id}`, { method: 'PATCH', body: { name: form.name, phone: form.phone, address: form.address, scheme: Number(form.scheme), status: form.status, followUpDate: form.followUpDate || null } });
      hydrate(r.lead); toast('Saved'); onChanged();
    } catch (e) { toast(e.message, 'error'); } finally { setSaving(false); }
  };
  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setNoteBusy(true);
    try { const r = await api(`/leads/${id}/notes`, { method: 'POST', body: { text: note } }); setLead(r.lead); setNote(''); toast('Note added'); }
    catch (e2) { toast(e2.message, 'error'); } finally { setNoteBusy(false); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const archiveToggle = () => setConfirm(lead.isArchived
    ? { title: 'Restore lead?', message: 'It will return to your active leads.', label: 'Restore', run: async () => { await api(`/leads/${id}/restore`, { method: 'POST' }); toast('Lead restored'); onChanged(); load(); } }
    : { title: 'Archive lead?', message: 'It moves to the archive. You can restore it anytime.', label: 'Archive', danger: true, run: async () => { await api(`/leads/${id}`, { method: 'DELETE' }); toast('Lead archived'); onChanged(); onClose(); } });
  const permanent = () => setConfirm({ title: 'Delete permanently?', message: 'This erases the lead and its notes forever. This cannot be undone.', label: 'Delete forever', danger: true, run: async () => { await api(`/leads/${id}?permanent=true`, { method: 'DELETE' }); toast('Lead deleted'); onChanged(); onClose(); } });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside role="dialog" aria-modal="true" aria-label="Lead details" className="h-full w-full max-w-lg overflow-y-auto border-l border-gold/30 bg-maroon-900 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-maroon-900/95 px-4 py-3 backdrop-blur">
          <h2 className="text-lg text-gold">Lead details</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full px-3 py-1 text-2xl leading-none hover:bg-white/10">×</button>
        </div>
        <div className="space-y-5 p-4">
          {err && <ErrorBox message={err} onRetry={load} />}
          {!lead && !err && <div className="flex justify-center py-16"><Spinner className="!h-8 !w-8" /></div>}
          {lead && form && (
            <>
              <div className="flex flex-wrap gap-2">
                <a href={telHref(lead.phone)} className="flex-1 rounded-full bg-sky-600 px-4 py-2.5 text-center text-sm font-bold text-white no-underline">📞 Call</a>
                <a href={waHref(lead)} target="_blank" rel="noopener noreferrer" className="flex-1 rounded-full bg-green-600 px-4 py-2.5 text-center text-sm font-bold text-white no-underline">💬 WhatsApp</a>
              </div>

              <section className="space-y-3">
                <label className="block text-xs text-white/70">Name<input className={`${inputCls} mt-1`} value={form.name} onChange={set('name')} /></label>
                <label className="block text-xs text-white/70">Phone<input className={`${inputCls} mt-1`} inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })} /></label>
                <label className="block text-xs text-white/70">Address<textarea className={`${inputCls} mt-1`} rows={3} value={form.address} onChange={set('address')} /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs text-white/70">Scheme
                    <select className={`${inputCls} mt-1`} value={form.scheme} onChange={set('scheme')}>{SCHEMES.map((s) => <option key={s} value={s}>Scheme {s}</option>)}</select>
                  </label>
                  <label className="block text-xs text-white/70">Status
                    <select className={`${inputCls} mt-1`} value={form.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select>
                  </label>
                </div>
                <label className="block text-xs text-white/70">Follow-up date
                  <div className="mt-1 flex gap-2">
                    <input type="date" className={inputCls} value={form.followUpDate} onChange={set('followUpDate')} />
                    {form.followUpDate && <button type="button" onClick={() => setForm({ ...form, followUpDate: '' })} className="rounded-lg border border-white/20 px-3 text-xs">Clear</button>}
                  </div>
                </label>
                <button type="button" disabled={!dirty || saving} onClick={save} className="w-full rounded-full bg-gradient-to-b from-gold to-gold-600 py-3 text-sm font-bold text-maroon-950">{saving ? 'Saving…' : dirty ? 'Save changes' : 'No changes'}</button>
              </section>

              <section>
                <h3 className="mb-2 text-sm text-gold">Notes &amp; activity</h3>
                <form onSubmit={addNote} className="flex gap-2">
                  <input className={inputCls} placeholder="e.g. Called, will pay on Monday" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} aria-label="New note" />
                  <button type="submit" disabled={noteBusy || !note.trim()} className="shrink-0 rounded-lg bg-white/15 px-4 text-sm font-semibold hover:bg-white/25">Add</button>
                </form>
                <ol className="mt-3 space-y-2 border-l border-white/15 pl-4">
                  {[...lead.notes].reverse().map((n) => (
                    <li key={n._id} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-gold" />
                      <p className="whitespace-pre-wrap text-sm">{n.text}</p>
                      <p className="text-[11px] text-white/45">{fmtDateTimeFull(n.createdAt)} · {n.by}</p>
                    </li>
                  ))}
                  <li className="relative"><span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-white/40" /><p className="text-sm text-white/70">Lead created</p><p className="text-[11px] text-white/45">{fmtDateTimeFull(lead.createdAt)}</p></li>
                </ol>
              </section>

              <section className="rounded-xl bg-black/20 p-3 text-xs text-white/60">
                <h3 className="mb-1.5 text-sm text-white/80">Source</h3>
                <dl className="grid grid-cols-[110px_1fr] gap-y-1">
                  {[['Submissions', lead.submissionCount], ['Last submitted', fmtDateTimeFull(lead.lastSubmittedAt)], ['Last contacted', fmtDateTimeFull(lead.lastContactedAt)], ['Button', lead.ctaSource], ['Campaign', lead.utm_campaign], ['Source', lead.utm_source], ['Medium', lead.utm_medium], ['Content', lead.utm_content], ['Term', lead.utm_term], ['Referrer', lead.referrer], ['Landing URL', lead.landingUrl]]
                    .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== '—').map(([k, v]) => (<div key={k} className="contents"><dt>{k}</dt><dd className="break-all text-white/80">{String(v)}</dd></div>))}
                </dl>
              </section>

              <div className="flex flex-wrap gap-2 border-t border-white/10 pt-4">
                <button type="button" onClick={archiveToggle} className={`rounded-full border px-4 py-2 text-xs font-bold ${lead.isArchived ? 'border-white/30' : 'border-red-400/50 text-red-200'}`}>{lead.isArchived ? 'Restore lead' : '🗂 Archive lead'}</button>
                {lead.isArchived && <button type="button" onClick={permanent} className="rounded-full bg-red-700 px-4 py-2 text-xs font-bold text-white">Delete permanently</button>}
              </div>
            </>
          )}
        </div>
      </aside>
      {confirm && <ConfirmDialog title={confirm.title} message={confirm.message} confirmLabel={confirm.label} danger={confirm.danger} onCancel={() => setConfirm(null)} onConfirm={async () => { try { await confirm.run(); } catch (e) { toast(e.message, 'error'); } setConfirm(null); }} />}
    </div>
  );
}
