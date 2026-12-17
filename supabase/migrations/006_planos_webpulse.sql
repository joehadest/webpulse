-- 006 — Renomeia o catálogo principal para Planos WebPulse
-- Mantém o mesmo registro (e os mesmos ids de plans/subscriptions) e é seguro reexecutar.

update public.products
   set slug = 'planos-webpulse',
       name = 'Planos WebPulse',
       description = 'Plano mensal ou anual para site mais simples ou com banco de dados — incluindo modelos de cardápio digital e loja virtual com painel de gestão.'
 where slug in ('gestao-pro', 'planos-webpulse');

insert into public.products (slug, name, description, access_url, access_notes, active)
values (
  'planos-webpulse',
  'Planos WebPulse',
  'Plano mensal ou anual para site mais simples ou com banco de dados — incluindo modelos de cardápio digital e loja virtual com painel de gestão.',
  'https://app.webpulseservicos.com',
  'Após a confirmação do Mercado Pago, o acesso aparece no seu painel. Use o mesmo e-mail da conta WebPulse.',
  true
)
on conflict (slug) do nothing;

update public.plans p
   set price_cents = case p.interval when 'year' then 120000 else 12000 end,
       active = true
  from public.products pr
 where pr.id = p.product_id
   and pr.slug = 'planos-webpulse';

insert into public.plans (product_id, name, price_cents, currency, interval, active)
select p.id, 'Mensal', 12000, 'BRL', 'month', true
  from public.products p
 where p.slug = 'planos-webpulse'
   and not exists (
     select 1 from public.plans pl
      where pl.product_id = p.id and pl.interval = 'month'
   );

insert into public.plans (product_id, name, price_cents, currency, interval, active)
select p.id, 'Anual', 120000, 'BRL', 'year', true
  from public.products p
 where p.slug = 'planos-webpulse'
   and not exists (
     select 1 from public.plans pl
      where pl.product_id = p.id and pl.interval = 'year'
   );
