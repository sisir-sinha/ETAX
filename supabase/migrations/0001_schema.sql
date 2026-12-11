-- ============================================================================
-- ETAX CMS — schema, row-level security, storage and helper functions
-- Apply in the Supabase SQL editor (or `supabase db push`).
--
-- Security model
--   * Public site reads only rows with status = 'published'.
--   * Every write requires a signed-in user whose profile role is admin/editor.
--   * The browser never holds a service-role key; supabase-js sends the user's
--     JWT as `Authorization: Bearer <access_token>` and RLS enforces the rest.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Profiles & roles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text,
  full_name     text,
  role          text not null default 'viewer'
                check (role in ('admin', 'editor', 'viewer')),
  last_login_at timestamptz,
  created_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Role helpers are SECURITY DEFINER so they can read profiles without
-- recursing through the profile policies themselves.
create or replace function public.current_role()
returns text
language sql stable security definer set search_path = public
as $$
  select coalesce((select p.role from public.profiles p where p.id = auth.uid()), 'anon');
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_staff());

drop policy if exists profiles_admin_write on public.profiles;
create policy profiles_admin_write on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.current_role());

-- Any new auth user gets a viewer profile automatically.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  -- The very first account ever created owns the studio. Without this there is
  -- a chicken-and-egg problem: promoting anyone requires an admin, and an empty
  -- project has none. Everyone after this starts as 'viewer'.
  if not exists (
    select 1 from public.profiles p
    where p.role = 'admin' and p.id <> new.id
  ) then
    update public.profiles set role = 'admin' where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Content: one row per item, grouped by `collection`
--    (services, projects, posts, team, testimonials, heroSlides, features,
--     steps, offices, partners, stats)
-- ---------------------------------------------------------------------------
create table if not exists public.content (
  id         uuid primary key default gen_random_uuid(),
  collection text not null,
  slug       text not null,
  title      text,
  data       jsonb not null default '{}'::jsonb,
  status     text not null default 'published'
             check (status in ('draft', 'published', 'archived')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null,
  unique (collection, slug)
);

create index if not exists content_collection_idx on public.content (collection, status, sort_order);

alter table public.content enable row level security;

drop policy if exists content_public_read on public.content;
create policy content_public_read on public.content
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists content_staff_all on public.content;
create policy content_staff_all on public.content
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- 3. Site settings (single row)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id         integer primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

alter table public.site_settings enable row level security;

drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists settings_staff_write on public.site_settings;
create policy settings_staff_write on public.site_settings
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- 4. Leads (quote / callback / contact / subscriber)
-- ---------------------------------------------------------------------------
create table if not exists public.leads (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('quote', 'callback', 'contact', 'subscriber')),
  name        text,
  email       text,
  phone       text,
  service     text,
  subject     text,
  message     text,
  payload     jsonb not null default '{}'::jsonb,
  status      text not null default 'new'
              check (status in ('new', 'contacted', 'qualified', 'won', 'closed', 'spam')),
  assigned_to uuid references auth.users (id) on delete set null,
  notes       text,
  source_path text,
  user_agent  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_kind_idx on public.leads (kind);

alter table public.leads enable row level security;

-- Visitors may only create a brand-new lead; they can never read or edit.
drop policy if exists leads_public_insert on public.leads;
create policy leads_public_insert on public.leads
  for insert to anon, authenticated
  with check (status = 'new');

drop policy if exists leads_staff_all on public.leads;
create policy leads_staff_all on public.leads
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- 5. Page views (analytics)
-- ---------------------------------------------------------------------------
create table if not exists public.page_views (
  id         bigint generated always as identity primary key,
  path       text not null,
  referrer   text,
  session_id text,
  device     text,
  created_at timestamptz not null default now()
);

create index if not exists page_views_created_idx on public.page_views (created_at desc);
create index if not exists page_views_path_idx on public.page_views (path);

alter table public.page_views enable row level security;

drop policy if exists views_public_insert on public.page_views;
create policy views_public_insert on public.page_views
  for insert to anon, authenticated with check (true);

drop policy if exists views_staff_read on public.page_views;
create policy views_staff_read on public.page_views
  for select to authenticated using (public.is_staff());

drop policy if exists views_staff_delete on public.page_views;
create policy views_staff_delete on public.page_views
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 6. Article comments (moderated)
-- ---------------------------------------------------------------------------
create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_slug  text not null,
  name       text not null,
  email      text,
  body       text not null,
  status     text not null default 'pending'
             check (status in ('pending', 'approved', 'spam')),
  created_at timestamptz not null default now()
);

create index if not exists comments_post_idx on public.comments (post_slug, status);

alter table public.comments enable row level security;

drop policy if exists comments_public_insert on public.comments;
create policy comments_public_insert on public.comments
  for insert to anon, authenticated with check (status = 'pending');

drop policy if exists comments_public_read on public.comments;
create policy comments_public_read on public.comments
  for select to anon, authenticated using (status = 'approved');

drop policy if exists comments_staff_all on public.comments;
create policy comments_staff_all on public.comments
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- 7. Media library (metadata for the `media` storage bucket)
-- ---------------------------------------------------------------------------
create table if not exists public.media (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  url        text not null,
  path       text,
  kind       text default 'image',
  size_bytes bigint,
  tags       text[] default '{}',
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null
);

alter table public.media enable row level security;

drop policy if exists media_public_read on public.media;
create policy media_public_read on public.media
  for select to anon, authenticated using (true);

drop policy if exists media_staff_write on public.media;
create policy media_staff_write on public.media
  for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Storage bucket for uploads
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists media_objects_read on storage.objects;
create policy media_objects_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');

drop policy if exists media_objects_write on storage.objects;
create policy media_objects_write on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_staff());

drop policy if exists media_objects_delete on storage.objects;
create policy media_objects_delete on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_staff());

-- ---------------------------------------------------------------------------
-- 8. Audit log
-- ---------------------------------------------------------------------------
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  actor       uuid references auth.users (id) on delete set null,
  actor_email text,
  action      text not null,
  entity      text not null,
  entity_id   text,
  detail      jsonb default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists audit_created_idx on public.audit_log (created_at desc);

alter table public.audit_log enable row level security;

drop policy if exists audit_staff_read on public.audit_log;
create policy audit_staff_read on public.audit_log
  for select to authenticated using (public.is_staff());

drop policy if exists audit_staff_insert on public.audit_log;
create policy audit_staff_insert on public.audit_log
  for insert to authenticated with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- 9. updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists content_touch on public.content;
create trigger content_touch before update on public.content
  for each row execute function public.touch_updated_at();

drop trigger if exists leads_touch on public.leads;
create trigger leads_touch before update on public.leads
  for each row execute function public.touch_updated_at();

drop trigger if exists settings_touch on public.site_settings;
create trigger settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 10. Explicit privileges
--
-- Supabase grants anon/authenticated access to the public schema by default,
-- but that is a project setting we cannot rely on: if "Expose schemas" or the
-- default privileges change, every dashboard query fails with
-- "permission denied for table …". Grant exactly what RLS is meant to police —
-- the policies below stay the real gate — and nothing more.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

-- Content & settings are public-readable; writes are gated by is_staff().
grant select on public.content to anon, authenticated;
grant select on public.site_settings to anon, authenticated;

-- Visitors may create leads / comments / page views but never read them back.
-- The RLS policies above are what stop anon from actually seeing anything.
grant insert on public.leads to anon, authenticated;
grant insert on public.comments to anon, authenticated;
grant insert on public.page_views to anon, authenticated;

-- Public reads that RLS narrows to approved / published rows only.
grant select on public.comments to anon, authenticated;
grant select on public.media to anon, authenticated;

-- Staff surfaces. The privilege is intentionally broad here — is_staff() in the
-- policies is the real gate, and a narrow grant would silently break a screen.
grant select, update, delete on public.leads to authenticated;
grant select, insert, update, delete on public.media to authenticated;
grant select, update, delete on public.comments to authenticated;
grant select on public.page_views to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.content to authenticated;
grant select, insert, update on public.site_settings to authenticated;
grant select, insert on public.audit_log to authenticated;

-- Role helpers are created above, so they can be granted here. The reporting
-- RPCs are granted at the end of 0002_reports.sql, once they exist.
grant execute on function public.current_role() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- Storage objects in the `media` bucket follow the same staff rule.
do $$
begin
  if to_regclass('storage.objects') is not null then
    execute 'grant select on storage.objects to anon, authenticated';
    execute 'grant insert, update, delete on storage.objects to authenticated';
  end if;
end $$;
