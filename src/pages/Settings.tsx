import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { Field } from '../components/ui';
import { Notice } from '../components/AuthShell';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { fillTemplate, brl } from '../lib/format';
import { planName } from '../config/app';

export default function Settings() {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState('');
  const [business, setBusiness] = useState('');
  const [pix, setPix] = useState('');
  const [tpl, setTpl] = useState('');
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!profile) return;
    setName(profile.full_name ?? ''); setBusiness(profile.business_name ?? ''); setPix(profile.pix_key ?? ''); setTpl(profile.message_template);
  }, [profile]);

  async function save(e: FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from('profiles').update({
      full_name: name.trim().slice(0, 80), business_name: business.trim().slice(0, 80) || null, pix_key: pix.trim().slice(0, 120) || null, message_template: tpl.trim().slice(0, 600),
    }).eq('id', user!.id);
    setMsg(error ? { kind: 'error', text: 'Não foi possível salvar.' } : { kind: 'ok', text: 'Configurações salvas.' });
    await refreshProfile();
  }

  const preview = fillTemplate(tpl, { nome: 'Maria', valor: brl(89.9), vencimento: '10/01/2027', pix: pix ? `Chave Pix: ${pix}.` : '', empresa: business });

  return (
    <AppLayout>
      <h1 className="text-3xl font-extrabold text-white">Configurações</h1>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <form onSubmit={save} className="card max-w-2xl space-y-4 p-6">
        <Field label="Seu nome"><input className="input" required value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Nome do seu negócio (aparece na mensagem)"><input className="input" placeholder="Ex.: Academia Força Total" value={business} onChange={(e) => setBusiness(e.target.value)} /></Field>
        <Field label="Sua chave Pix (opcional)"><input className="input" value={pix} onChange={(e) => setPix(e.target.value)} /></Field>
        <Field label="Mensagem de cobrança do WhatsApp">
          <textarea className="input min-h-[110px]" value={tpl} onChange={(e) => setTpl(e.target.value)} />
        </Field>
        <p className="text-xs text-slate-500">Variáveis: {'{nome} {valor} {vencimento} {pix} {empresa}'}</p>
        <div className="rounded-xl border border-ink-600 bg-ink-950 p-3 text-sm text-slate-300"><span className="text-xs text-slate-500">Prévia:</span><br />{preview}</div>
        <button className="btn-primary">Salvar</button>
      </form>
      <div className="card max-w-2xl space-y-2 p-6 text-sm text-slate-300">
        <p>Plano atual: <b className="text-white">{planName(profile?.plan ?? 'basico')}</b></p>
        <p>E-mail: {profile?.email ?? user?.email}</p>
        <Link to="/recuperar-senha" className="btn-ghost mt-2">Alterar senha</Link>
      </div>
    </AppLayout>
  );
}
