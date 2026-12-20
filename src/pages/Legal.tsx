import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { APP_NAME } from '../config/app';

const Shell = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="min-h-screen">
    <header className="border-b border-ink-700/60"><div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4"><Logo /><Link to="/" className="text-sm text-slate-400 hover:text-white">Voltar</Link></div></header>
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-12 text-slate-300"><h1 className="text-3xl font-extrabold text-white">{title}</h1>{children}</article>
  </div>
);

export const Terms = () => (
  <Shell title="Termos de uso">
    <p>O {APP_NAME} é uma ferramenta de organização de mensalidades e cobranças. Ele não processa pagamentos nem recebe valores em nome do usuário.</p>
    <p>Você é responsável pelos dados de clientes que cadastra e por ter autorização para contatá-los. É proibido usar o serviço para fins ilegais ou para envio de mensagens abusivas.</p>
    <p>Contas podem ser suspensas em caso de abuso. O serviço é oferecido como está, sem garantia de disponibilidade ininterrupta.</p>
    <p className="text-sm text-slate-500">Texto-modelo: revise com um advogado e inclua os dados da sua empresa antes de operar comercialmente.</p>
  </Shell>
);

export const Privacy = () => (
  <Shell title="Política de privacidade">
    <p>Tratamos seus dados conforme a LGPD. Coletamos nome, e-mail, os dados de clientes e cobranças que você cadastra e informações de uso necessárias ao funcionamento.</p>
    <p>Os dados ficam armazenados no Supabase e são acessíveis apenas pela conta que os cadastrou. Você pode corrigir ou excluir seus dados a qualquer momento, inclusive pedindo a exclusão da conta ao suporte.</p>
    <p>Você é o controlador dos dados dos seus clientes; nós atuamos como operadores, apenas para prestar o serviço.</p>
    <p className="text-sm text-slate-500">Texto-modelo: revise com um advogado e inclua razão social, CNPJ e e-mail do encarregado.</p>
  </Shell>
);
