export const APP_NAME = 'CobraFácil';

export interface PlanInfo { id: 'basico' | 'pro' | 'plus'; name: string; price: number; clients: string; }
export const PLANS: PlanInfo[] = [
  { id: 'basico', name: 'Básico', price: 29.9, clients: 'Até 30 clientes' },
  { id: 'pro', name: 'Pro', price: 49.9, clients: 'Até 100 clientes' },
  { id: 'plus', name: 'Plus', price: 69.9, clients: 'Clientes ilimitados' },
];
export const planName = (id: string) => PLANS.find((p) => p.id === id)?.name ?? id;
