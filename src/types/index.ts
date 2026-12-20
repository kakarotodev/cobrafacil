export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  business_name: string | null;
  pix_key: string | null;
  message_template: string;
  plan: 'basico' | 'pro' | 'plus';
}
export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  monthly_amount: number;
  due_day: number;
  active: boolean;
}
export interface Charge {
  id: string;
  customer_id: string;
  description: string;
  amount: number;
  due_date: string; // YYYY-MM-DD
  status: 'pending' | 'paid' | 'cancelled';
  paid_at: string | null;
}
export type ChargeRow = Charge & { customers: { name: string; phone: string | null } | null };
