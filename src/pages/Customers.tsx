import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { Field, Modal } from '../components/ui';
import { Notice } from '../components/AuthShell';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { brl } from '../lib/format';
import type { Customer } from '../types';

interface Form { id?: string; name: string; phone: string; email: string; amount: string; due_day: string; active: boolean }
const EMPTY: Form = { name: '', phone: '', email: '', amount: '', due_day: '10', active: true };

export default function Customers() {
  const { user } = useAuth();
  const [list, setList] = useState<Customer[]>([]);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('customers').select('*').order('name');
    setList((data as Customer[]) ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form || !user) return;
    const amount = Number(form.amount.replace(',', '.'));
    const day = Number(form.due_day);
    if (!(amount >= 0)) return setError('Informe um valor válido.');
    if (!(day >= 1 && day <= 28)) return setError('O dia de vencimento deve ser de 1 a 28.');
    const payload = { name: form.name.trim(), phone: form.phone.trim() || null, email: form.email.trim() || null, monthly_amount: amount, due_day: day, active: form.active };
    const { error: err } = form.id
      ? await supabase.from('customers').update(payload).eq('id', form.id)
      : await supabase.from('customers').insert({ ...payload, user_id: user.id });
    if (err) return setError(err.message);
    setForm(null);
    setError('');
    await load();
  }

  async function remove(c: Customer) {
    if (!window.confirm(`Excluir ${c.name}? As cobranças dele também serão apagadas.`)) return;
    await supabase.from('customers').delete().eq('id', c.id);
    await load();
  }

  const shown = list.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-white">Clientes</h1>
        <button className="btn-primary" onClick={() => { setForm(EMPTY); setError(''); }}><Plus size={16} /> Novo cliente</button>
      </div>
      <input className="input max-w-sm" placeholder="Buscar cliente" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-ink-700 text-slate-400"><tr>{['Nome', 'Telefone', 'Mensalidade', 'Vence dia', 'Status', ''].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">Nenhum cliente cadastrado.</td></tr>}
            {shown.map((c) => (
              <tr key={c.id} className="border-b border-ink-800">
                <td className="px-4 py-3 text-white">{c.name}</td>
                <td className="px-4 py-3">{c.phone ?? '—'}</td>
                <td className="px-4 py-3">{brl(c.monthly_amount)}</td>
                <td className="px-4 py-3">{c.due_day}</td>
                <td className="px-4 py-3">{c.active ? 'Ativo' : 'Inativo'}</td>
                <td className="flex gap-3 px-4 py-3">
                  <button aria-label="Editar" onClick={() => { setError(''); setForm({ id: c.id, name: c.name, phone: c.phone ?? '', email: c.email ?? '', amount: String(c.monthly_amount), due_day: String(c.due_day), active: c.active }); }}><Pencil size={16} /></button>
                  <button aria-label="Excluir" className="hover:text-red-400" onClick={() => void remove(c)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <Modal title={form.id ? 'Editar cliente' : 'Novo cliente'} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            {error && <Notice kind="error">{error}</Notice>}
            <Field label="Nome"><input className="input" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="WhatsApp (com DDD)"><input className="input" inputMode="tel" placeholder="(16) 99999-9999" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="E-mail (opcional)"><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Mensalidade (R$)"><input className="input" required inputMode="decimal" placeholder="99,90" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
              <Field label="Dia do vencimento (1–28)"><input className="input" required type="number" min={1} max={28} value={form.due_day} onChange={(e) => setForm({ ...form, due_day: e.target.value })} /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Cliente ativo (gera cobrança todo mês)</label>
            <button className="btn-primary w-full">Salvar</button>
          </form>
        </Modal>
      )}
    </AppLayout>
  );
}
