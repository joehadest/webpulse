# Setup SaaS + Mercado Pago

Checklist para colocar a loja de assinaturas no ar.

## 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, rode o arquivo [`supabase/migrations/001_saas.sql`](../supabase/migrations/001_saas.sql).
3. Em **Authentication → Providers**, deixe **Email** ativo (confirmação por e-mail opcional no início).
4. Em **Authentication → URL Configuration**, adicione:
   - Site URL: `https://www.webpulseservicos.com`
   - Redirect URLs: `https://www.webpulseservicos.com/auth/callback` e `http://localhost:3000/auth/callback`
5. Copie em **Project Settings → API**:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (só no servidor)

## 2. Mercado Pago

1. Conta em [mercadopago.com.br/developers](https://www.mercadopago.com.br/developers).
2. Crie uma aplicação e copie o **Access Token** (TEST no sandbox, APP_USR em produção) → `MERCADOPAGO_ACCESS_TOKEN`.
3. Webhooks → URL de produção:
   ```
   https://www.webpulseservicos.com/api/webhooks/mercadopago?secret=SEU_SEGREDO
   ```
   Defina o mesmo valor em `MERCADOPAGO_WEBHOOK_SECRET`.
4. Eventos: `subscription_preapproval` e `payment` (se disponível).

## 3. Variáveis na Vercel

Copie de [`.env.example`](../.env.example):

```
NEXT_PUBLIC_SITE_URL=https://www.webpulseservicos.com
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
MERCADOPAGO_ACCESS_TOKEN=...
MERCADOPAGO_WEBHOOK_SECRET=...
```

Redeploy após salvar.

## 4. Produto real

No Supabase, edite a tabela `products` (slug `gestao-pro`) e `plans` com nome, preço e `access_url` do seu sistema. Ou insira novos produtos.

## 5. Teste

1. `npm run dev` com `.env.local` preenchido.
2. Cadastre um usuário em `/cadastro`.
3. Em `/loja/gestao-pro`, clique Assinar → checkout MP (use comprador de teste no sandbox).
4. Confirme o webhook (ou force `status = active` na tabela `subscriptions` para validar o painel).
5. Em `/dashboard`, o link de acesso deve aparecer com status **Ativa**.

## Fluxo

Visitante → `/loja` → login → Mercado Pago → webhook → `/dashboard` com acesso.
