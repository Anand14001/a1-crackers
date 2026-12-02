export const STATUSES = [
  { value: 'new', label: 'New', cls: 'bg-gold text-maroon-950 border-gold' },
  { value: 'contacted', label: 'Contacted', cls: 'bg-sky-500/20 text-sky-200 border-sky-400/40' },
  { value: 'interested', label: 'Interested', cls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40' },
  { value: 'follow_up', label: 'Follow-up', cls: 'bg-orange-500/20 text-orange-200 border-orange-400/40' },
  { value: 'converted', label: 'Converted', cls: 'bg-green-500/30 text-green-100 border-green-400/50' },
  { value: 'not_interested', label: 'Not interested', cls: 'bg-white/10 text-white/60 border-white/20' },
];
export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.value, s]));
export const SCHEMES = [300, 400, 500, 750, 1000, 1500];

const IST = 'Asia/Kolkata';
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: IST, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true }) : '—');
export const fmtDateTimeFull = (d) => (d ? new Date(d).toLocaleString('en-IN', { timeZone: IST, dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { timeZone: IST, day: '2-digit', month: 'short', year: 'numeric' }) : '—');
/** value for <input type="date"> in IST */
export const toDateInput = (d) => (d ? new Date(new Date(d).getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10) : '');
export const todayIST = () => toDateInput(new Date());

export const telHref = (phone) => `tel:+91${phone}`;
export const waHref = (lead) =>
  `https://wa.me/91${lead.phone}?text=${encodeURIComponent(`Hi ${lead.name}, this is A1 Sivakasi Crackers. Thank you for your interest in our Diwali Saving Plan – Scheme ${lead.scheme}. How can we help you?`)}`;

const IST_MS = 5.5 * 3600 * 1000;
const DAY = 86400000;
/** follow-up date is today (IST) or overdue, and the lead is still open */
export const isFollowUpDue = (l) => {
  if (!l.followUpDate || ['converted', 'not_interested'].includes(l.status)) return false;
  const now = Date.now();
  const tomorrowStart = now - ((now + IST_MS) % DAY) + DAY;
  return new Date(l.followUpDate).getTime() < tomorrowStart;
};
