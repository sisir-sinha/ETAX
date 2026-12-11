-- ============================================================================
-- ETAX CMS — reporting / analytics RPCs
-- All functions are SECURITY INVOKER: they run with the caller's RLS
-- permissions, so only staff can read the aggregates they return.
-- ============================================================================

create or replace function public.dashboard_overview()
returns jsonb
language plpgsql stable security invoker set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'not authorised' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'leads_total',      (select count(*) from leads),
    'leads_new',        (select count(*) from leads where status = 'new'),
    'leads_won',        (select count(*) from leads where status = 'won'),
    'leads_week',       (select count(*) from leads where created_at > now() - interval '7 days'),
    'leads_prev_week',  (select count(*) from leads where created_at between now() - interval '14 days' and now() - interval '7 days'),
    'views_total',      (select count(*) from page_views),
    'views_today',      (select count(*) from page_views where created_at >= date_trunc('day', now())),
    'views_week',       (select count(*) from page_views where created_at > now() - interval '7 days'),
    'views_prev_week',  (select count(*) from page_views where created_at between now() - interval '14 days' and now() - interval '7 days'),
    'content_total',    (select count(*) from content),
    'content_draft',    (select count(*) from content where status = 'draft'),
    'comments_pending', (select count(*) from comments where status = 'pending'),
    'media_total',      (select count(*) from media)
  ) into result;

  return result;
end;
$$;

-- Daily time series for a date window (default: last 30 days)
create or replace function public.timeseries(days integer default 30)
returns jsonb
language plpgsql stable security invoker set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'not authorised' using errcode = '42501';
  end if;

  with span as (
    select generate_series(
      date_trunc('day', now()) - make_interval(days => greatest(days, 1) - 1),
      date_trunc('day', now()),
      interval '1 day'
    ) as d
  )
  select jsonb_agg(jsonb_build_object(
    'date',  to_char(s.d, 'YYYY-MM-DD'),
    'views', (select count(*) from page_views v where v.created_at >= s.d and v.created_at < s.d + interval '1 day'),
    'leads', (select count(*) from leads l      where l.created_at >= s.d and l.created_at < s.d + interval '1 day')
  ) order by s.d) into result
  from span s;

  return coalesce(result, '[]'::jsonb);
end;
$$;

-- Top pages, referrers and devices
create or replace function public.top_pages(days integer default 30, max_rows integer default 10)
returns jsonb
language plpgsql stable security invoker set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'not authorised' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'pages', coalesce((
      select jsonb_agg(jsonb_build_object('path', p, 'count', c) order by c desc)
      from (
        select path p, count(*) c from page_views
        where created_at > now() - make_interval(days => greatest(days, 1))
        group by path order by c desc limit greatest(max_rows, 1)
      ) t
    ), '[]'::jsonb),
    'referrers', coalesce((
      select jsonb_agg(jsonb_build_object('referrer', r, 'count', c) order by c desc)
      from (
        select coalesce(nullif(referrer, ''), 'direct') r, count(*) c from page_views
        where created_at > now() - make_interval(days => greatest(days, 1))
        group by 1 order by c desc limit greatest(max_rows, 1)
      ) t
    ), '[]'::jsonb),
    'devices', coalesce((
      select jsonb_agg(jsonb_build_object('device', d, 'count', c) order by c desc)
      from (
        select coalesce(device, 'unknown') d, count(*) c from page_views
        where created_at > now() - make_interval(days => greatest(days, 1))
        group by 1 order by c desc
      ) t
    ), '[]'::jsonb),
    'leads_by_kind', coalesce((
      select jsonb_agg(jsonb_build_object('kind', k, 'count', c) order by c desc)
      from (select kind k, count(*) c from leads group by 1 order by c desc) t
    ), '[]'::jsonb),
    'leads_by_status', coalesce((
      select jsonb_agg(jsonb_build_object('status', s, 'count', c) order by c desc)
      from (select status s, count(*) c from leads group by 1 order by c desc) t
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

-- Monthly rollup used by the report builder / CSV export
create or replace function public.monthly_report(months integer default 12)
returns jsonb
language plpgsql stable security invoker set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'unauthorized' using errcode = '42501';
  end if;

  with span as (
    select generate_series(
      date_trunc('month', now()) - make_interval(months => greatest(months, 1) - 1),
      date_trunc('month', now()),
      interval '1 month'
    ) as m
  )
  select jsonb_agg(jsonb_build_object(
    'month', to_char(s.m, 'YYYY-MM'),
    'views', (select count(*) from page_views v where v.created_at >= s.m and v.created_at < s.m + interval '1 month'),
    'leads', (select count(*) from leads l      where l.created_at >= s.m and l.created_at < s.m + interval '1 month'),
    'won',   (select count(*) from leads l      where l.status = 'won' and l.created_at >= s.m and l.created_at < s.m + interval '1 month')
  ) order by s.m) into result
  from span s;

  return coalesce(result, '[]'::jsonb);
end;
$$;

-- Promote a user to staff. Callable by existing admins only (or the SQL editor
-- / service role when bootstrapping the very first admin).
create or replace function public.set_user_role(target_email text, new_role text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  target_id uuid;
begin
  if not public.is_admin() then
    raise exception 'only admins may change roles' using errcode = '42501';
  end if;
  if new_role not in ('admin', 'editor', 'viewer') then
    raise exception 'invalid role %', new_role;
  end if;

  select id into target_id from auth.users where lower(email) = lower(target_email);
  if target_id is null then
    raise exception 'no user registered with %', target_email;
  end if;

  update public.profiles set role = new_role where id = target_id;

  insert into public.audit_log (actor, actor_email, action, entity, entity_id, detail)
  values (auth.uid(), (select email from auth.users where id = auth.uid()),
          'role.change', 'profile', target_id::text, jsonb_build_object('email', target_email, 'role', new_role));

  return new_role;
end;
$$;

revoke all on function public.set_user_role(text, text) from public;
grant execute on function public.set_user_role(text, text) to authenticated;
grant execute on function public.dashboard_overview() to authenticated;
grant execute on function public.timeseries(integer) to authenticated;
grant execute on function public.top_pages(integer, integer) to authenticated;
grant execute on function public.monthly_report(integer) to authenticated;

-- ---------------------------------------------------------------------------
-- Privileges for the reporting RPCs
--
-- SECURITY INVOKER: they run with the caller's own rights, so the RLS policies
-- on the underlying tables still apply. Only signed-in staff can call them.
-- Granted here (not in 0001) because these functions must exist first.
-- ---------------------------------------------------------------------------
grant execute on function public.dashboard_overview() to authenticated;
grant execute on function public.timeseries(integer) to authenticated;
grant execute on function public.top_pages(integer, integer) to authenticated;
grant execute on function public.monthly_report(integer) to authenticated;
grant execute on function public.set_user_role(text, text) to authenticated;
