-- WebPulse SaaS: products, plans, subscriptions, entitlements
-- Rode no SQL Editor do Supabase (ou via CLI: supabase db push)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  access_url text,
  access_notes text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  name text not null,
  price_cents integer not null check (price_cents > 0),
  currency text not null default 'BRL',
  interval text not null check (interval in ('month', 'year')),
  mp_preapproval_plan_id text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists plans_product_id_idx on public.plans (product_id);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id uuid not null references public.plans (id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'past_due', 'canceled')),
  mp_preapproval_id text,
  mp_payment_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscriptions_user_id_idx on public.subscriptions (user_id);
create index if not exists subscriptions_mp_preapproval_id_idx
  on public.subscriptions (mp_preapproval_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.products enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;

-- Grants explícitos (PostgREST/anon precisa disso além das policies)
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.products to anon, authenticated, service_role;
grant select on table public.plans to anon, authenticated, service_role;
grant select, insert on table public.subscriptions to authenticated;
grant all on table public.subscriptions to service_role;
grant all on table public.products to service_role;
grant all on table public.plans to service_role;

-- Catálogo público (somente ativos)
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  to anon, authenticated
  using (active = true);

drop policy if exists "plans_public_read" on public.plans;
create policy "plans_public_read"
  on public.plans for select
  to anon, authenticated
  using (active = true);

-- Assinaturas: usuário só vê as próprias
drop policy if exists "subscriptions_own_read" on public.subscriptions;
create policy "subscriptions_own_read"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

-- Inserts de assinatura pelo próprio usuário (checkout cria pending)
drop policy if exists "subscriptions_own_insert" on public.subscriptions;
create policy "subscriptions_own_insert"
  on public.subscriptions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Updates de status vêm do service role (webhook) — sem policy de update para authenticated

-- ---------------------------------------------------------------------------
-- Seed: primeiro produto placeholder
-- ---------------------------------------------------------------------------

insert into public.products (slug, name, description, access_url, access_notes, active)
values (
  'gestao-pro',
  'Gestão Pro',
  'Sistema de gestão sob medida em modelo SaaS: painel, usuários e dados em tempo real. Substitua este placeholder pelo seu produto real.',
  'https://app.webpulseservicos.com',
  'Após o pagamento aprovado, acesse o link do sistema com o mesmo e-mail da conta WebPulse. Em caso de dúvida, fale no WhatsApp.',
  true
)
on conflict (slug) do nothing;

insert into public.plans (product_id, name, price_cents, currency, interval, active)
select p.id, 'Mensal', 9700, 'BRL', 'month', true
from public.products p
where p.slug = 'gestao-pro'
  and not exists (
    select 1 from public.plans pl
    where pl.product_id = p.id and pl.interval = 'month' and pl.name = 'Mensal'
  );

insert into public.plans (product_id, name, price_cents, currency, interval, active)
select p.id, 'Anual', 97000, 'BRL', 'year', true
from public.products p
where p.slug = 'gestao-pro'
  and not exists (
    select 1 from public.plans pl
    where pl.product_id = p.id and pl.interval = 'year' and pl.name = 'Anual'
  );
