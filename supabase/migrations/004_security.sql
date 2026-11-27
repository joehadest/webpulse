-- 004 — Segurança de pagamentos e acessos
-- Rode no SQL Editor do Supabase ANTES de publicar o código que acompanha
-- esta migração. É seguro reexecutar.
--
-- Fecha três brechas em que um usuário logado, usando a chave pública
-- (anon) que vai para o navegador, conseguia burlar o pagamento chamando a
-- API REST do Supabase direto:
--   1. criar a própria assinatura já com status 'active';
--   2. marcar o próprio orçamento como 'paid' (ou mudar o preço);
--   3. ler o access_url dos produtos sem ter pago.
-- A partir daqui, toda escrita em assinaturas e orçamentos é feita só pelo
-- servidor (service_role), nas rotas /api/checkout* e no webhook.

-- ---------------------------------------------------------------------------
-- 1. Assinaturas: usuário só lê as próprias
-- ---------------------------------------------------------------------------
drop policy if exists "subscriptions_own_insert" on public.subscriptions;
revoke insert, update, delete on table public.subscriptions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Orçamentos: usuário só lê os próprios
-- ---------------------------------------------------------------------------
drop policy if exists "quotes_own_insert" on public.project_quotes;
drop policy if exists "quotes_own_update" on public.project_quotes;
revoke insert, update, delete on table public.project_quotes from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Produtos: catálogo público, mas sem o link de acesso
--    (o painel lê access_url pelo servidor, só para assinatura ativa)
-- ---------------------------------------------------------------------------
revoke select on table public.products from anon, authenticated;
grant select (id, slug, name, description, access_notes, active, created_at)
  on table public.products to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Orçamento: taxa de criação e mensalidade acompanhadas separadamente,
--    e estados de estorno/cancelamento
-- ---------------------------------------------------------------------------
alter table public.project_quotes
  add column if not exists setup_paid_at timestamptz;

alter table public.project_quotes
  add column if not exists monthly_status text not null default 'pending';

alter table public.project_quotes
  drop constraint if exists project_quotes_monthly_status_check;
alter table public.project_quotes
  add constraint project_quotes_monthly_status_check
  check (monthly_status in ('pending', 'active', 'paused', 'canceled'));

alter table public.project_quotes
  drop constraint if exists project_quotes_status_check;
alter table public.project_quotes
  add constraint project_quotes_status_check
  check (status in (
    'draft', 'awaiting_payment', 'paid', 'in_progress', 'done', 'refunded', 'canceled'
  ));

-- ---------------------------------------------------------------------------
-- 5. Avatares: ao renomear/substituir, o arquivo continua na pasta do dono
-- ---------------------------------------------------------------------------
drop policy if exists "avatars_own_update" on storage.objects;
create policy "avatars_own_update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
