import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Download, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Field, Modal, StatusBadge } from '../components/ui';
import { Notice } from '../components/AuthShell';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { brl, displayStatus, fmtDate, monthStart, toISO, todayISO } from '../lib/format';
import { loadCharges, markPaid, reminderLink, removeCharge, undoPaid } from '../services/charges';
import type { ChargeRow, Customer } from '../types';

const FILTERS: [string, string][] = [['all', 'Todas'], ['pending', 'Pendentes'], ['overdue', 'Atrasadas'], ['paid', 'Pagas']];

export default function Charges() {
  const { user, profile } = useAuth();
  const [rows, setRows] = useState<ChargeRow[]>([]);
  const [month, setMonth] = useState(monthStart(new Date()).slice(0, 7));
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [modal, setModal] = useState(false);
  const [error, setError] = useState('');
  const [f, setF] = useState({ customer_id: '', description: '', amount: '', due_date: todayISO() });

  const load = useCallback(async () => {
    let range;
    if (month) { const [y, m] = month.split('-').map(Number); range = { from: `${month}-01`, to: toISO(new Date(y, m, 1)) }; }
    const { rows: r } = await loadCharges(range);
    setRows(r);
  }, [month]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { supabase.from('customers').select('*').order('name').then(({ data }) => setCustomers((data as Customer[]) ?? [])); }, []);

  const shown = rows.filter((c) => (filter === 'all' || displayStatus(c) === filter) && (c.customers?.name ?? '').toLowerCase().includes(search.toLowerCase()));
  const total = shown.reduce((s, c) => s + Number(c.amount), 0);

  async function add(e: FormEvent) {
    e.preventDefault();
    const amount = Number(f.amount.replace(',', '.'));
    if (!f.customer_id) return setError('Escolha um cliente.');
    if (!(amount >= 0)) return setError('Informe um valor válido.');
    const { error: err } = await supabase.from('charges').insert({ user_id: user!.id, customer_id: f.customer_id, description: f.description.trim() || 'Cobrança avulsa', amount, due_date: f.due_date });
    if (err) return setError('Não foi possível criar a cobrança.');
    setModal(false); setError('');
    await load();
  }

  function exportCsv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const lines = [['Cliente', 'Descrição', 'Vencimento', 'Valor', 'Status'].join(';'),
      ...shown.map((c) => [esc(c.customers?.name ?? ''), esc(c.description), fmtDate(c.due_date), String(c.amount).replace('.', ','), displayStatus(c)].join(';'))];
    const url = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `cobrancas-${month || 'todas'}.csv`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-white">Cobranças</h1>
        <div className="flex gap-2">
          <button className="btn-ghost" onClick={exportCsv}><Download size={16} /> CSV</button>
          <button className="btn-primary" onClick={() => { setModal(true); setError(''); }}><Plus size={16} /> Cobrança avulsa</button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input type="month" className="input w-44" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mês" />
        <button className="text-sm text-slate-400 underline" onClick={() => setMonth('')}>ver todos os meses</button>
        <div className="flex gap-1">
          {FILTERS.map(([id, label]) => <button key={id} onClick={() => setFilter(id)} className={filter === id ? 'btn-primary !px-3 !py-1.5' : 'btn-ghost !px-3 !py-1.5'}>{label}</button>)}
        </div>
        <input className="input w-52" placeholder="Buscar cliente" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-700 text-slate-400"><tr>{['Cliente', 'Descrição', 'Vencimento', 'Valor', 'Status', ''].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Nenhuma cobrança neste filtro. Use “Gerar cobranças do mês” no Painel.</td></tr>}
            {shown.map((c) => {
              const st = displayStatus(c);
              const link = reminderLink(c, profile);
              return (
                <tr key={c.id} className="border-b border-ink-800">
                  <td className="px-4 py-3 text-white">{c.customers?.name}</td>
                  <td className="px-4 py-3">{c.description}</td>
                  <td className="px-4 py-3">{fmtDate(c.due_date)}</td>
                  <td className="px-4 py-3">{brl(c.amount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={st} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {st !== 'paid' && link && <a href={link} target="_blank" rel="noopener noreferrer" aria-label="Cobrar no WhatsApp" className="text-emerald-300 hover:text-emerald-200"><MessageCircle size={18} /></a>}
                      {st === 'paid'
                        ? <button className="btn-ghost !px-2.5 !py-1 text-xs" onClick={async () => { await undoPaid(c.id); await load(); }}>Desfazer</button>
                        : <button className="btn-primary !px-2.5 !py-1 text-xs" onClick={async () => { await markPaid(c.id); await load(); }}>Marcar paga</button>}
                      <button aria-label="Excluir" className="hover:text-red-400" onClick={async () => { if (window.confirm('Excluir esta cobrança?')) { await removeCharge(c.id); await load(); } }}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {shown.length > 0 && <tfoot><tr><td colSpan={3} className="px-4 py-3 text-right text-slate-400">Total listado</td><td className="px-4 py-3 font-bold text-white" colSpan={3}>{brl(total)}</td></tr></tfoot>}
        </table>
      </div>

      {modal && (
        <Modal title="Cobrança avulsa" onClose={() => setModal(false)}>
          <form onSubmit={add} className="space-y-3">
            {error && <Notice kind="error">{error}</Notice>}
            <Field label="Cliente">
              <select className="input" value={f.customer_id} onChange={(e) => setF({ ...f, customer_id: e.target.value })}>
                <option value="">Selecione…</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Descrição"><input className="input" placeholder="Ex.: Matrícula, material, aula extra" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Valor (R$)"><input className="input" required inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field>
              <Field label="Vencimento"><input className="input" required type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></Field>
            </div>
            <button className="btn-primary w-full">Criar cobrança</button>
          </form>
        </Modal>
      )}
    </AppLayout>
  );
}
