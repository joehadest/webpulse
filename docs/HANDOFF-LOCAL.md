# Handoff — desenvolvimento local

Este documento resume como continuar o WebPulse **fora do Cloud Agent**, na sua máquina.

## Onde fica o projeto

- **Pasta canônica (use esta no Cursor):** `c:\Users\Joel\Documents\dev joe\webpulse`
- **Evite abrir:** `...\webpulse\webpulse` (clone aninhado duplicado; o git da raiz lista essa pasta como `webpulse/` não rastreada)
- **Backup antigo (referência):** `c:\Users\Joel\Documents\dev joe\webpulse-consolidated` — não é mais a fonte principal

## Como rodar

```bash
cd "c:\Users\Joel\Documents\dev joe\webpulse"
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Loja em `/loja`, cadastro em `/cadastro`, painel em `/dashboard`.

Build de produção (opcional):

```bash
npm run build
npm start
```

## Variáveis de ambiente

1. Copie o modelo:

   ```bash
   copy .env.example .env.local
   ```

2. Preencha **no seu `.env.local` local** (nunca commite este arquivo). O `.env.local` da raiz já existe; confira se está completo.

| Variável | Onde obter |
|----------|------------|
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` em dev; `https://www.webpulseservicos.com` em produção |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Mesma tela → `anon` `public` |
| `SUPABASE_SERVICE_ROLE_KEY` | Mesma tela → `service_role` (somente servidor; não exponha no client) |
| `MERCADOPAGO_ACCESS_TOKEN` | Mercado Pago Developers → Credenciais (`TEST-...` sandbox, `APP_USR-...` produção) |
| `MERCADOPAGO_WEBHOOK_SECRET` | Valor que você definir; deve bater com a query `?secret=` na URL do webhook |

### Secrets no Cursor Cloud

Valores configurados em **Cursor → Secrets** (Cloud Agent) **não são copiados** para o `.env.local` da sua máquina. Você precisa colar manualmente no `.env.local` local ou nas variáveis da Vercel.

**Checklist rápido:** confira no `.env.local` se ainda faltam valores (comum no início):

- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `MERCADOPAGO_ACCESS_TOKEN`
- [ ] `MERCADOPAGO_WEBHOOK_SECRET` (se for validar assinatura do webhook)

Detalhes de produto e deploy: [SAAS-SETUP.md](./SAAS-SETUP.md).

## Supabase (SQL)

Migrations no repositório:

- `supabase/migrations/001_saas.sql` — tabelas, RLS, seed do produto `gestao-pro`
- `supabase/migrations/002_grants_fix.sql` — ajustes de grants (se aplicável ao seu projeto)

**Confirme no painel do Supabase** (SQL Editor → histórico / Table Editor) se esses scripts já foram executados no seu projeto. Se não rodou, execute na ordem `001` → `002`.

### Auth (Supabase Dashboard)

Em **Authentication → URL Configuration**:

- **Site URL:** `https://www.webpulseservicos.com` (e/ou `http://localhost:3000` para dev)
- **Redirect URLs:**  
  - `http://localhost:3000/auth/callback`  
  - `https://www.webpulseservicos.com/auth/callback`

## Mercado Pago — webhook

URL de produção sugerida (ajuste o segredo):

```
https://www.webpulseservicos.com/api/webhooks/mercadopago?secret=SEU_SEGREDO
```

O mesmo segredo deve estar em `MERCADOPAGO_WEBHOOK_SECRET`. Em dev local, webhooks públicos exigem túnel (ngrok, Cloudflare Tunnel, etc.) apontando para `http://localhost:3000/api/webhooks/mercadopago`.

## O que foi consolidado (nov/2025)

Código SaaS na raiz: `app/loja`, `app/dashboard`, `app/login`, `app/cadastro`, `app/auth`, `app/api/*`, `components/auth`, `components/loja`, `components/dashboard`, `lib/supabase`, `lib/mercadopago.ts`, `lib/catalog*.ts`, `middleware.ts`, `docs/`, `supabase/migrations/`, `.env.example`, README atualizado.

## Próximo passo no Cursor

1. **File → Open Folder** → `c:\Users\Joel\Documents\dev joe\webpulse` (não a subpasta `webpulse\webpulse`).
2. Preencha o `.env.local` conforme acima.
3. Siga [SAAS-SETUP.md](./SAAS-SETUP.md) para testar checkout e painel.