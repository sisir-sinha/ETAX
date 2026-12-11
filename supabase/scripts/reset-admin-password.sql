-- ============================================================================
-- Diagnose and fix "Wrong e-mail or password" for a dashboard account.
--
-- Supabase's SQL editor runs plain SQL only (no psql commands, and it commits
-- everything you run), so this file is in two parts. Run PART A first, read the
-- output, then run PART B.
--
-- If you have not created the account at all yet, use create-admin-user.sql
-- instead — this file assumes the row in auth.users already exists.
--
-- Usual causes, in order of likelihood:
--   1. The account was created by create-admin-user.sql while the
--      'CHANGE-ME-before-running' placeholder was still in it.
--   2. The password was typed with a different keyboard layout or a stray space.
--   3. auth.identities has no row for the user — GoTrue needs one for e-mail
--      sign-in even though auth.users can look perfectly fine.
-- ============================================================================


-- ══════════════════════════ PART A — diagnose ═══════════════════════════════
-- Change the two addresses below if you are fixing a different account.

select
  u.email,
  u.encrypted_password is not null            as has_password,
  left(coalesce(u.encrypted_password, ''), 7) as hash_format,
  length(coalesce(u.encrypted_password, ''))  as hash_length,
  u.email_confirmed_at is not null            as email_confirmed,
  u.banned_until,
  (select count(*) from auth.identities i where i.user_id = u.id) as identity_rows,
  (select p.role from public.profiles p where p.id = u.id)        as profile_role
from auth.users u
where lower(u.email) = lower('iadmin@etax.com.bd');

-- What is stored is a bcrypt hash, so it cannot be read back. This tells you
-- whether the password you have been typing is really the stored one.
-- Replace the literal, run, and look at the single boolean column.
select (u.encrypted_password = crypt('the-password-you-have-been-typing', u.encrypted_password)) as password_matches
from auth.users u
where lower(u.email) = lower('iadmin@etax.com.bd');


-- ══════════════════════════ PART B — fix ════════════════════════════════════
-- 1. Put the password you actually want in BOTH places marked <<PASSWORD>>
--    (there are two occurrences). Then run this whole part.
--
-- 2. Setting encrypted_password directly is what the Dashboard's own
--    "Reset password" does, so the result is identical.

update auth.users
   set encrypted_password = crypt('<<PASSWORD>>', gen_salt('bf', 10)),
       email_confirmed_at = coalesce(email_confirmed_at, now()),
       banned_until       = null,
       updated_at         = now()
 where lower(email) = lower('iadmin@etax.com.bd');

-- 3. Ensure the identity row GoTrue needs for e-mail sign-in exists.
insert into auth.identities (provider_id, user_id, identity_data, provider,
                             last_sign_in_at, created_at, updated_at)
select u.id::text,
       u.id,
       jsonb_build_object('sub', u.id::text, 'email', lower(u.email),
                          'email_verified', true, 'phone_verified', false),
       'email', now(), now(), now()
  from auth.users u
 where lower(u.email) = lower('iadmin@etax.com.bd')
   and not exists (select 1 from auth.identities i where i.user_id = u.id);

-- 4. Verify: this must return password_matches = true.
select (u.encrypted_password = crypt('<<PASSWORD>>', u.encrypted_password)) as password_matches,
       u.email_confirmed_at is not null as confirmed,
       (select count(*) from auth.identities i where i.user_id = u.id) as identity_rows
from auth.users u
where lower(u.email) = lower('iadmin@etax.com.bd');
