import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import type { DisplayStatus } from '../lib/format';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4" onClick={onClose}>
      <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button aria-label="Fechar" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const BADGE: Record<DisplayStatus, [string, string]> = {
  paid: ['Paga', 'bg-emerald-500/15 text-emerald-300'],
  pending: ['Pendente', 'bg-sky-500/15 text-sky-300'],
  overdue: ['Atrasada', 'bg-red-500/15 text-red-300'],
  cancelled: ['Cancelada', 'bg-slate-500/20 text-slate-400'],
};
export function StatusBadge({ status }: { status: DisplayStatus }) {
  const [label, cls] = BADGE[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block text-sm text-slate-300">{label}<div className="mt-1">{children}</div></label>
);
