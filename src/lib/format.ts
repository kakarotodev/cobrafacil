import type { Charge } from '../types';

export const brl = (v: number) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const parseDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmtDate = (s: string) => parseDate(s).toLocaleDateString('pt-BR');
export const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const todayISO = () => toISO(new Date());
export const monthStart = (d: Date) => toISO(new Date(d.getFullYear(), d.getMonth(), 1));
export const localMonthOf = (iso: string) => toISO(new Date(iso)).slice(0, 7);
export const daysLate = (due: string) => Math.max(0, Math.round((parseDate(todayISO()).getTime() - parseDate(due).getTime()) / 86400000));

export type DisplayStatus = 'paid' | 'overdue' | 'pending' | 'cancelled';
export const displayStatus = (c: Charge): DisplayStatus => (c.status === 'pending' && c.due_date < todayISO() ? 'overdue' : c.status);

export function waLink(phone: string | null | undefined, text: string) {
  if (!phone) return null;
  let d = phone.replace(/\D/g, '');
  if (d.length < 10) return null;
  if (d.length <= 11) d = `55${d}`;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export function fillTemplate(t: string, v: Record<string, string>) {
  return t.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '').replace(/ {2,}/g, ' ').trim();
}
