-- Fix rápido se 001 já rodou parcialmente sem grants/policies.
-- Seguro reexecutar.

grant usage on schema public to anon, authenticated, service_role;
grant select on table public.products to anon, authenticated, service_role;
grant select on table public.plans to anon, authenticated, service_role;
grant select, insert on table public.subscriptions to authenticated;
grant all on table public.subscriptions to service_role;
grant all on table public.products to service_role;
grant all on table public.plans to service_role;

alter table public.products enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;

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

drop policy if exists "subscriptions_own_read" on public.subscriptions;
create policy "subscriptions_own_read"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "subscriptions_own_insert" on public.subscriptions;
create policy "subscriptions_own_insert"
  on public.subscriptions for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Seed se faltar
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
