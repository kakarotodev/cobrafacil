import { Link } from 'react-router-dom';
import { Bell, CalendarCheck, Check, FileDown, TrendingDown, Users } from 'lucide-react';
import { Logo } from '../components/Logo';
import { APP_NAME, PLANS } from '../config/app';
import { brl } from '../lib/format';
import { useAuth } from '../contexts/AuthContext';

const BENEFITS = [
  { icon: Users, title: 'Cadastro simples de clientes', text: 'Alunos, pacientes ou clientes com valor da mensalidade e dia de vencimento.' },
  { icon: CalendarCheck, title: 'Cobranças do mês em 1 clique', text: 'Gere todas as mensalidades do mês de uma vez, sem duplicar.' },
  { icon: TrendingDown, title: 'Controle de inadimplência', text: 'Veja quem está em atraso, há quantos dias e quanto você tem a receber.' },
  { icon: Bell, title: 'Lembretes pelo WhatsApp', text: 'Abra a conversa com a mensagem pronta (com valor, vencimento e Pix) e envie com um toque.' },
  { icon: FileDown, title: 'Relatório em planilha', text: 'Exporte suas cobranças em CSV para abrir no Excel ou Google Planilhas.' },
];

const FAQ = [
  ['Preciso instalar algo?', 'Não. Funciona no navegador do computador ou do celular.'],
  ['O sistema envia o WhatsApp sozinho?', 'Não. Ele abre a conversa com a mensagem pronta e você só aperta enviar. Assim você usa seu próprio número.'],
  ['O sistema recebe o dinheiro dos meus clientes?', 'Não. Você continua recebendo como já faz (Pix, dinheiro, cartão) e marca a cobrança como paga no painel.'],
  ['Meus dados ficam seguros?', 'Sim. Cada conta acessa apenas os próprios dados, com isolamento garantido no banco de dados.'],
];

export default function Landing() {
  const { session } = useAuth();
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,.18),transparent_60%)]">
      <header className="border-b border-ink-700/60">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <div className="flex gap-2">
            {session ? <Link to="/painel" className="btn-primary">Abrir painel</Link> : (<><Link to="/entrar" className="btn-ghost">Entrar</Link><Link to="/cadastrar" className="btn-primary">Testar agora</Link></>)}
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 pb-12 pt-20 text-center fade-in">
        <h1 className="text-4xl font-extrabold leading-tight text-white md:text-6xl">Pare de perder dinheiro com <span className="gradient-text">mensalidades esquecidas</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">Controle vencimentos, pagamentos e inadimplência em um só painel. Ideal para academias, professores particulares, escolas pequenas e prestadores de serviços.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={session ? '/painel' : '/cadastrar'} className="btn-primary px-6 py-3">Começar agora</Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600/20 text-brand-400"><Icon size={20} /></span>
              <h3 className="mt-4 font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-center text-3xl font-extrabold text-white">Planos simples</h2>
        <p className="mt-2 text-center text-slate-400">Todos os recursos em todos os planos. Muda só o número de clientes.</p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.id} className={`card p-6 ${p.id === 'pro' ? 'border-brand-500 shadow-xl shadow-brand-600/20' : ''}`}>
              <h3 className="text-lg font-bold text-white">{p.name}</h3>
              <p className="mt-3 text-3xl font-extrabold text-white">{brl(p.price)}<span className="text-sm font-medium text-slate-400">/mês</span></p>
              <p className="mt-4 flex gap-2 text-sm text-slate-300"><Check size={16} className="mt-0.5 text-brand-400" />{p.clients}</p>
              <p className="mt-2 flex gap-2 text-sm text-slate-300"><Check size={16} className="mt-0.5 text-brand-400" />Cobranças, lembretes e relatórios</p>
              <Link to="/cadastrar" className={`mt-6 w-full ${p.id === 'pro' ? 'btn-primary' : 'btn-ghost'}`}>Testar</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14">
        <h2 className="text-center text-3xl font-extrabold text-white">Perguntas frequentes</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="card p-5"><summary className="cursor-pointer font-semibold text-white">{q}</summary><p className="mt-3 text-sm text-slate-400">{a}</p></details>
          ))}
        </div>
      </section>

      <footer className="mt-10 border-t border-ink-700/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-400 md:flex-row">
          <Logo />
          <div className="flex gap-5"><Link to="/privacidade" className="hover:text-white">Privacidade</Link><Link to="/termos" className="hover:text-white">Termos de uso</Link></div>
          <p>© {new Date().getFullYear()} {APP_NAME}</p>
        </div>
      </footer>
    </div>
  );
}
