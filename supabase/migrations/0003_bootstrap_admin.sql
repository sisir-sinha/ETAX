-- ============================================================================
-- ETAX CMS — bootstrap the administrator accounts
--
-- Run this AFTER the account(s) exist in Authentication → Users. It is safe to
-- run again at any time (it is a plain UPDATE, not an INSERT).
--
-- The SQL editor runs as `postgres`, so no staff role exists yet and the
-- admin-only RPC is deliberately bypassed here — once, on purpose.
--
-- Background: handle_new_user() already makes the *first* account in an empty
-- project an admin, so usually nothing is needed here. This file is the
-- explicit, idempotent safety net: it promotes the known owner addresses even
-- if the account was created before the trigger was installed, or if the
-- project already had other users.
-- ============================================================================

update public.profiles
   set role = 'admin',
       full_name = coalesce(full_name, 'ETAX Administrator')
 where lower(email) in (
         lower('sci.surajit@gmail.com'),
         lower('iadmin@etax.com.bd')
       );

-- Verify — every account and its role:
select id, email, full_name, role, created_at
  from public.profiles
 order by created_at;
