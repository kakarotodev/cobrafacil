import { supabase } from '../lib/supabase';
import { brl, fillTemplate, fmtDate, waLink } from '../lib/format';
import type { ChargeRow, Profile } from '../types';

export const markPaid = (id: string) => supabase.from('charges').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', id);
export const undoPaid = (id: string) => supabase.from('charges').update({ status: 'pending', paid_at: null }).eq('id', id);
export const removeCharge = (id: string) => supabase.from('charges').delete().eq('id', id);

export function reminderLink(c: ChargeRow, p: Profile | null) {
  const msg = fillTemplate(p?.message_template ?? '', {
    nome: c.customers?.name ?? '',
    valor: brl(c.amount),
    vencimento: fmtDate(c.due_date),
    pix: p?.pix_key ? `Chave Pix: ${p.pix_key}.` : '',
    empresa: p?.business_name ?? '',
  });
  return waLink(c.customers?.phone, msg);
}

export async function loadCharges(range?: { from: string; to: string }) {
  let q = supabase.from('charges').select('*, customers(name,phone)').neq('status', 'cancelled').order('due_date', { ascending: false }).limit(2000);
  if (range) q = q.gte('due_date', range.from).lt('due_date', range.to);
  const { data, error } = await q;
  return { rows: (data as unknown as ChargeRow[]) ?? [], error };
}
