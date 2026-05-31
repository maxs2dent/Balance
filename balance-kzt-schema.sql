-- ============================================================
-- BalanceKZT — Supabase Schema
-- Выполни в: Supabase → SQL Editor → New query
-- ============================================================

-- Расширение для UUID
create extension if not exists "uuid-ossp";

-- ============================================================
-- 1. PROFILES — профили пользователей
-- ============================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now()
);

-- Автоматически создавать профиль при регистрации
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 2. PARTNERS — контрагенты
-- ============================================================
create table public.partners (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id)
);

-- Вставляем первого контрагента
insert into public.partners (name) values ('Юрий');

-- ============================================================
-- 3. TRANSACTIONS — операции
-- ============================================================
create table public.transactions (
  id uuid default uuid_generate_v4() primary key,
  partner_id uuid not null references public.partners(id) on delete restrict,
  type text not null check (type in ('transfer', 'payment')),
  -- transfer: перевод тенге
  date date not null default current_date,
  recipient text,                    -- получатель (для transfer)
  amount_kzt numeric(15,2),          -- сумма KZT (для transfer)
  rate numeric(10,4),                -- курс (для transfer)
  amount_rub numeric(15,2),          -- начислено RUB (авто: amount_kzt / rate, округлено вверх до 10)
  -- payment: поступление денег
  payment_rub numeric(15,2),         -- получено RUB (для payment)
  comment text,
  -- история изменений
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  updated_by uuid references public.profiles(id)
);

-- Триггер updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger transactions_updated_at
  before update on public.transactions
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- 4. VIEW — статистика по контрагентам
-- ============================================================
create or replace view public.partner_stats as
select
  p.id as partner_id,
  p.name as partner_name,
  p.is_active,
  -- баланс = начислено - получено
  coalesce(sum(t.amount_rub) filter (where t.type = 'transfer'), 0)
    - coalesce(sum(t.payment_rub) filter (where t.type = 'payment'), 0) as balance,
  -- всего начислено
  coalesce(sum(t.amount_rub) filter (where t.type = 'transfer'), 0) as total_charged,
  -- всего получено
  coalesce(sum(t.payment_rub) filter (where t.type = 'payment'), 0) as total_received,
  -- всего переведено KZT
  coalesce(sum(t.amount_kzt) filter (where t.type = 'transfer'), 0) as total_kzt,
  -- количество операций
  count(t.id) as operations_count,
  -- средний курс
  case
    when sum(t.amount_kzt) filter (where t.type = 'transfer') > 0
    then sum(t.amount_kzt) filter (where t.type = 'transfer')
       / nullif(sum(t.amount_rub) filter (where t.type = 'transfer'), 0)
    else null
  end as avg_rate,
  -- последняя операция
  max(t.date) as last_operation_date
from public.partners p
left join public.transactions t on t.partner_id = p.id
group by p.id, p.name, p.is_active;

-- ============================================================
-- 5. ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles enable row level security;
alter table public.partners enable row level security;
alter table public.transactions enable row level security;

-- Profiles: каждый видит свой профиль, admin видит все
create policy "profiles_select" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update" on public.profiles
  for update using (auth.uid() = id);

-- Partners: все авторизованные видят
create policy "partners_select" on public.partners
  for select using (auth.role() = 'authenticated');

create policy "partners_insert" on public.partners
  for insert with check (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "partners_update" on public.partners
  for update using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Transactions: авторизованные видят, пишут и пользователи и админы, удаляет только admin
create policy "transactions_select" on public.transactions
  for select using (auth.role() = 'authenticated');

create policy "transactions_insert" on public.transactions
  for insert with check (auth.role() = 'authenticated');

create policy "transactions_update" on public.transactions
  for update using (auth.role() = 'authenticated');

create policy "transactions_delete" on public.transactions
  for delete using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- ============================================================
-- 6. ФУНКЦИЯ — округление вверх до 10 рублей
-- ============================================================
create or replace function public.round_up_to_10(amount numeric)
returns numeric as $$
begin
  return ceil(amount / 10) * 10;
end;
$$ language plpgsql immutable;

-- Пример: select public.round_up_to_10(153841); → 153850
-- Пример: select public.round_up_to_10(153851); → 153860

-- ============================================================
-- ГОТОВО!
-- Следующий шаг: создать первого admin-пользователя.
-- После регистрации выполни:
-- update public.profiles set role = 'admin' where email = 'твой@email.com';
-- ============================================================
