-- ============================================================
-- ETAX — optional lead capture table (Supabase / PostgreSQL)
-- Run once in the Supabase SQL editor, then set
--   VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
-- on the Vercel project to start receiving form submissions.
-- ============================================================

create table if not exists public.leads (
  id         bigint generated always as identity primary key,
  kind       text not null,                  -- leads | messages | subscribers
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Visitors (anon key) may insert only; nobody may read without service role.
create policy "anon can submit leads"
  on public.leads
  for insert
  to anon
  with check (true);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_kind_idx on public.leads (kind);
