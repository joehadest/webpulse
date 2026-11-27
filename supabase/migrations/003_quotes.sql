-- Orçamentos sob medida (questionário + pagamento)

create table if not exists public.project_quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  diagnosis jsonb,
  answers jsonb not null default '{}'::jsonb,
  project_type text not null
    check (project_type in ('landing', 'system')),
  setup_cents integer not null default 0 check (setup_cents >= 0),
  monthly_cents integer not null default 0 check (monthly_cents >= 0),
  status text not null default 'draft'
    check (status in ('draft', 'awaiting_payment', 'paid', 'in_progress', 'done')),
  contact_name text,
  contact_email text,
  contact_whatsapp text,
  mp_payment_id text,
  mp_preapproval_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists project_quotes_user_id_idx
  on public.project_quotes (user_id);

create index if not exists project_quotes_status_idx
  on public.project_quotes (status);

drop trigger if exists project_quotes_set_updated_at on public.project_quotes;
create trigger project_quotes_set_updated_at
  before update on public.project_quotes
  for each row execute function public.set_updated_at();

alter table public.project_quotes enable row level security;

grant select, insert, update on table public.project_quotes to authenticated;
grant all on table public.project_quotes to service_role;

drop policy if exists "quotes_own_read" on public.project_quotes;
create policy "quotes_own_read"
  on public.project_quotes for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "quotes_own_insert" on public.project_quotes;
create policy "quotes_own_insert"
  on public.project_quotes for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "quotes_own_update" on public.project_quotes;
create policy "quotes_own_update"
  on public.project_quotes for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
