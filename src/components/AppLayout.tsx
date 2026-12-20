import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../contexts/AuthContext';

const LINKS: [string, string][] = [['/painel', 'Painel'], ['/clientes', 'Clientes'], ['/cobrancas', 'Cobranças'], ['/configuracoes', 'Configurações']];

export function AppLayout({ children }: { children: ReactNode }) {
  const { signOut } = useAuth();
  const nav = useNavigate();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink-700/60 bg-ink-950/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Logo to="/painel" />
          <button className="btn-ghost !px-3 !py-1.5" onClick={async () => { await signOut(); nav('/'); }}><LogOut size={15} /> Sair</button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${isActive ? 'bg-brand-600/25 text-white' : 'text-slate-400 hover:text-white'}`}>{label}</NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">{children}</main>
    </div>
  );
}
