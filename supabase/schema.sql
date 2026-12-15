-- AFRI EXCHANGE — schéma initial Supabase
-- À exécuter uniquement dans un NOUVEAU projet Supabase dédié à AFRI EXCHANGE.
-- Ne jamais réutiliser le projet TONTI CASH.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_afri_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users a
    where a.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_afri_admin() from public;
grant execute on function public.is_afri_admin() to anon, authenticated;

create table if not exists public.currencies (
  code text primary key check (code ~ '^[A-Z0-9]{2,8}$'),
  name text not null,
  symbol text not null default '',
  enabled boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.exchange_rates (
  currency_code text primary key references public.currencies(code) on update cascade,
  xof_rate numeric(20,6) not null check (xof_rate > 0),
  is_demo boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text not null default '',
  enabled boolean not null default false,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.customer_requests (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  customer_email text not null check (char_length(customer_email) <= 254),
  request_type text not null check (char_length(request_type) between 2 and 80),
  message text not null default '' check (char_length(message) <= 2000),
  status text not null default 'new' check (status in ('new','reviewing','answered','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.currencies enable row level security;
alter table public.exchange_rates enable row level security;
alter table public.services enable row level security;
alter table public.customer_requests enable row level security;

drop policy if exists "Admin can read admin list" on public.admin_users;
create policy "Admin can read admin list" on public.admin_users
for select to authenticated using (public.is_afri_admin());

drop policy if exists "Public can read enabled currencies" on public.currencies;
create policy "Public can read enabled currencies" on public.currencies
for select to anon, authenticated using (enabled or public.is_afri_admin());

drop policy if exists "Admin manages currencies" on public.currencies;
create policy "Admin manages currencies" on public.currencies
for all to authenticated using (public.is_afri_admin()) with check (public.is_afri_admin());

drop policy if exists "Public can read demo rates" on public.exchange_rates;
create policy "Public can read demo rates" on public.exchange_rates
for select to anon, authenticated using (is_demo or public.is_afri_admin());

drop policy if exists "Admin manages rates" on public.exchange_rates;
create policy "Admin manages rates" on public.exchange_rates
for all to authenticated using (public.is_afri_admin()) with check (public.is_afri_admin());

drop policy if exists "Public can read enabled services" on public.services;
create policy "Public can read enabled services" on public.services
for select to anon, authenticated using (enabled or public.is_afri_admin());

drop policy if exists "Admin manages services" on public.services;
create policy "Admin manages services" on public.services
for all to authenticated using (public.is_afri_admin()) with check (public.is_afri_admin());

drop policy if exists "Public can submit a request" on public.customer_requests;
create policy "Public can submit a request" on public.customer_requests
for insert to anon, authenticated
with check (
  status = 'new'
  and char_length(customer_name) between 2 and 100
  and char_length(customer_email) between 5 and 254
  and char_length(request_type) between 2 and 80
  and char_length(message) <= 2000
);

drop policy if exists "Admin reads and manages requests" on public.customer_requests;
create policy "Admin reads and manages requests" on public.customer_requests
for all to authenticated using (public.is_afri_admin()) with check (public.is_afri_admin());

insert into public.currencies(code,name,symbol,sort_order) values
('XOF','Franc CFA','FCFA',1),
('EUR','Euro','€',2),
('USD','Dollar américain','$',3),
('USDT','Tether','₮',4),
('USDC','USD Coin','$',5)
on conflict (code) do nothing;

insert into public.exchange_rates(currency_code,xof_rate,is_demo) values
('XOF',1,true),('EUR',655.957,true),('USD',600,true),('USDT',600,true),('USDC',600,true)
on conflict (currency_code) do nothing;

insert into public.services(slug,title,description,enabled,sort_order) values
('currency-exchange','Change de devises','Présentation de démonstration des conversions de devises.',true,1),
('digital-assets','Actifs numériques','Service envisagé, désactivé pour toute opération réelle.',false,2),
('payment-methods','Moyens de paiement','Intégrations à étudier avec des partenaires autorisés.',false,3)
on conflict (slug) do nothing;

-- Après avoir créé le compte administrateur dans Supabase Auth,
-- ajouter son UUID ici depuis SQL Editor :
-- insert into public.admin_users(user_id) values ('UUID_DU_COMPTE_ADMIN');
