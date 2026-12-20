-- =====================================================================
-- CobraFácil — schema (cole no Supabase > SQL Editor > Run)
-- =====================================================================
create table if not exists public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  email            text,
  full_name        text,
  business_name    text,
  pix_key          text,
  message_template text not null default 'Olá {nome}! Passando para lembrar da sua mensalidade de {valor}, com vencimento em {vencimento}. {pix} Qualquer dúvida, é só chamar. {empresa}',
  plan             text not null default 'basico' check (plan in ('basico','pro','plus')),
  created_at       timestamptz not null default now()
);

create table if not exists public.customers (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  name           text not null check (char_length(name) between 1 and 120),
  phone          text,
  email          text,
  monthly_amount numeric(10,2) not null default 0 check (monthly_amount >= 0),
  due_day        int not null default 10 check (due_day between 1 and 28),
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);

create table if not exists public.charges (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  customer_id     uuid not null references public.customers(id) on delete cascade,
  description     text not null default 'Mensalidade',
  amount          numeric(10,2) not null check (amount >= 0),
  due_date        date not null,
  status          text not null default 'pending' check (status in ('pending','paid','cancelled')),
  paid_at         timestamptz,
  reference_month date,
  created_at      timestamptz not null default now(),
  unique (customer_id, reference_month)
);

create index if not exists idx_customers_user on public.customers (user_id);
create index if not exists idx_charges_user_due on public.charges (user_id, due_date);
create index if not exists idx_charges_customer on public.charges (customer_id);

-- Perfil automático no cadastro
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Limite de clientes por plano (aplicado no banco, não só na tela)
create or replace function public.enforce_customer_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_plan text; v_limit int; v_count int;
begin
  select plan into v_plan from public.profiles where id = new.user_id;
  v_limit := case v_plan when 'basico' then 30 when 'pro' then 100 else null end;
  if v_limit is not null then
    select count(*) into v_count from public.customers where user_id = new.user_id;
    if v_count >= v_limit then
      raise exception 'Limite de % clientes do seu plano atingido. Faça upgrade para cadastrar mais.', v_limit;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_customer_limit on public.customers;
create trigger trg_customer_limit before insert on public.customers for each row execute function public.enforce_customer_limit();

-- Gera as mensalidades do mês para clientes ativos (não duplica)
create or replace function public.generate_month_charges(p_month date)
returns int language plpgsql security invoker set search_path = public as $$
declare v_first date := date_trunc('month', p_month)::date; n int;
begin
  insert into public.charges (user_id, customer_id, description, amount, due_date, reference_month)
  select c.user_id, c.id, 'Mensalidade ' || to_char(v_first, 'MM/YYYY'), c.monthly_amount, v_first + (c.due_day - 1), v_first
  from public.customers c
  where c.user_id = auth.uid() and c.active
  on conflict (customer_id, reference_month) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- RLS: cada usuário só enxerga e altera os próprios dados
alter table public.profiles  enable row level security;
alter table public.customers enable row level security;
alter table public.charges   enable row level security;

drop policy if exists p_sel on public.profiles;  create policy p_sel on public.profiles for select using (auth.uid() = id);
drop policy if exists p_upd on public.profiles;  create policy p_upd on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists c_all on public.customers;
create policy c_all on public.customers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists ch_all on public.charges;
create policy ch_all on public.charges for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id and exists (select 1 from public.customers c where c.id = customer_id and c.user_id = auth.uid()));

-- Privilégios: o usuário NÃO altera o próprio plano
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, business_name, pix_key, message_template) on public.profiles to authenticated;
grant select, insert, update, delete on public.customers, public.charges to authenticated;
revoke execute on function public.generate_month_charges(date) from public, anon;
grant  execute on function public.generate_month_charges(date) to authenticated;

-- Para mudar o plano de um cliente seu (depois que ele pagar):
--   update public.profiles set plan = 'pro' where email = 'cliente@email.com';   -- basico | pro | plus
