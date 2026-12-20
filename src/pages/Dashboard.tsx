import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, CheckCircle2, Wallet, MessageCircle } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Notice } from '../components/AuthShell';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { brl, daysLate, displayStatus, fmtDate, localMonthOf, monthStart, parseDate, todayISO, toISO } from '../lib/format';
import { loadCharges, markPaid, reminderLink } from '../services/charges';
import type { ChargeRow } from '../types';

export default function Dashboard() {
  const { profile } = useAuth();
  const [rows, setRows] = useState<ChargeRow[]>([]);
  const [customersCount, setCustomersCount] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    const [{ rows: r }, { count }] = await Promise.all([loadCharges(), supabase.from('customers').select('id', { count: 'exact', head: true })]);
    setRows(r);
    setCustomersCount(count ?? 0);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function generate() {
    const { data, error } = await supabase.rpc('generate_month_charges', { p_month: monthStart(new Date()) });
    setMsg(error ? { kind: 'error', text: 'Não foi possível gerar as cobranças.' }
      : { kind: 'ok', text: data > 0 ? `${data} cobrança(s) gerada(s) para este mês.` : 'Nenhuma cobrança nova: o mês já está completo.' });
    await load();
  }

  const thisMonth = toISO(new Date()).slice(0, 7);
  const today = todayISO();
  const in7 = toISO(new Date(parseDate(today).getTime() + 7 * 86400000));
  const overdue = rows.filter((c) => displayStatus(c) === 'overdue').sort((a, b) => a.due_date.localeCompare(b.due_date));
  const toReceive = rows.filter((c) => c.status === 'pending' && c.due_date.startsWith(thisMonth)).reduce((s, c) => s + Number(c.amount), 0);
  const received = rows.filter((c) => c.status === 'paid' && c.paid_at && localMonthOf(c.paid_at) === thisMonth).reduce((s, c) => s + Number(c.amount), 0);
  const overdueSum = overdue.reduce((s, c) => s + Number(c.amount), 0);
  const upcoming = rows.filter((c) => c.status === 'pending' && c.due_date >= today && c.due_date <= in7);

  const cards = [
    { icon: Wallet, label: 'A receber neste mês', value: brl(toReceive), tone: 'text-sky-300' },
    { icon: CheckCircle2, label: 'Recebido neste mês', value: brl(received), tone: 'text-emerald-300' },
    { icon: AlertTriangle, label: `Em atraso (${overdue.length})`, value: brl(overdueSum), tone: 'text-red-300' },
    { icon: CalendarClock, label: 'Vencem em 7 dias', value: `${upcoming.length} · ${brl(upcoming.reduce((s, c) => s + Number(c.amount), 0))}`, tone: 'text-amber-300' },
  ];

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-white">Painel</h1>
        <button className="btn-primary" onClick={() => void generate()}>Gerar cobranças do mês</button>
      </div>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      {customersCount === 0 && (
        <div className="card p-6">
          <p className="font-semibold text-white">Comece por aqui</p>
          <p className="mt-1 text-sm text-slate-400">1) Cadastre seus clientes com valor e dia de vencimento. 2) Clique em “Gerar cobranças do mês”. 3) Cobre pelo WhatsApp e marque como paga.</p>
          <Link to="/clientes" className="btn-primary mt-4">Cadastrar primeiro cliente</Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="card p-5">
            <Icon size={20} className={tone} />
            <p className="mt-3 text-sm text-slate-400">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-white">{value}</p>
          </div>
        ))}
      </div>

      <section className="card p-5">
        <h2 className="text-lg font-bold text-white">Inadimplência — quem precisa ser cobrado</h2>
        {overdue.length === 0 ? <p className="mt-3 text-sm text-slate-400">Nenhuma cobrança em atraso. 🎉</p> : (
          <ul className="mt-3 divide-y divide-ink-700">
            {overdue.slice(0, 15).map((c) => {
              const link = reminderLink(c, profile);
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-white">{c.customers?.name}</p>
                    <p className="text-xs text-slate-400">{c.description} · venceu em {fmtDate(c.due_date)} · {daysLate(c.due_date)} dia(s) de atraso</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-red-300">{brl(c.amount)}</span>
                    {link
                      ? <a href={link} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3 !py-1.5"><MessageCircle size={15} /> Cobrar</a>
                      : <span className="text-xs text-slate-500">sem telefone</span>}
                    <button className="btn-primary !px-3 !py-1.5" onClick={async () => { await markPaid(c.id); await load(); }}>Paga</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </AppLayout>
  );
}
