-- 005 — Preços padrão: R$ 120/mês ou R$ 1.200/ano
-- É seguro reexecutar.
update public.plans p
   set price_cents = case p.interval when 'year' then 120000 else 12000 end
  from public.products pr
 where pr.id = p.product_id
   and pr.slug = 'gestao-pro';
