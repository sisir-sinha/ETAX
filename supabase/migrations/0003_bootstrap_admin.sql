-- ============================================================================
-- ETAX CMS — one-time bootstrap
--
-- 1. Register the admin account first (Dashboard → Authentication → Users →
--    "Add user", or the sign-up form at /dashboard/login).
-- 2. Replace the e-mail below and run this file in the SQL editor.
--    (The SQL editor runs as `postgres`, so no staff role exists yet — the
--    direct UPDATE bypasses the admin-only RPC on purpose, once.)
-- ============================================================================

update public.profiles
   set role = 'admin',
       full_name = coalesce(full_name, 'ETAX Administrator')
 where lower(email) = lower('sci.surajit@gmail.com');

-- Verify:
select id, email, full_name, role from public.profiles order by created_at;
