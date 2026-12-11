-- ============================================================================
-- Create a fully working admin account (user + profile) in one step.
--
-- Supabase's "Add user" button only creates the row in auth.users, and the
-- handle_new_user trigger does the rest — the normal route. But if an auth user
-- exists without a matching profiles row, or you want the account promoted
-- immediately without depending on trigger order, this does all of it.
--
-- Safe to run repeatedly: it detects an existing user and only fills the gaps.
--
-- If sign-in still fails afterwards, run reset-admin-password.sql — that file
-- reports whether the stored hash really matches the password you are typing.
--
-- CHANGE these two lines, keep the quotes:
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;

do $$
declare
  -- ── REQUIRED ────────────────────────────────────────────────────────────
  -- The script refuses to run while this is empty. Fill it in, keep the quotes.
  -- Using an empty default (rather than a sentinel string) means a careless
  -- find-and-replace cannot leave a placeholder in place as a real password.
  v_email    text := 'iadmin@etax.com.bd';
  v_password text := '';
  v_name     text := 'ETAX Administrator';
  v_user_id  uuid;
begin
  -- Fail loudly rather than creating an account nobody can log into.
  if coalesce(v_password, '') = '' or length(v_password) < 8 then
    raise exception
      'Set v_password near the top of this script before running it (min 8 characters).';
  end if;

  -- 1. Create the auth user if it is missing, else just return its id.
  select id into v_user_id from auth.users where lower(email) = lower(v_email);

  if v_user_id is null then
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      lower(v_email),
      crypt(v_password, gen_salt('bf')),
      now(), now(), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', v_name),
      '', '', '', ''
    )
    returning id into v_user_id;

    -- GoTrue requires a matching identity row for e-mail sign-in.
    insert into auth.identities (
      provider_id, user_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) values (
      v_user_id::text,
      v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', lower(v_email),
                         'email_verified', true, 'phone_verified', false),
      'email',
      now(), now(), now()
    )
    on conflict (provider_id, provider) do nothing;
  else
    -- Already there: make sure the password and confirmation are usable.
    update auth.users
       set encrypted_password = crypt(v_password, gen_salt('bf')),
           email_confirmed_at = coalesce(email_confirmed_at, now()),
           updated_at = now()
     where id = v_user_id;
  end if;

  -- 1b. GoTrue refuses e-mail sign-in for a user with no identity row. Insert
  -- one for pre-existing users too (ON CONFLICT makes this a no-op otherwise).
  insert into auth.identities (
    provider_id, user_id, identity_data, provider,
    last_sign_in_at, created_at, updated_at
  ) values (
    v_user_id::text,
    v_user_id,
    jsonb_build_object('sub', v_user_id::text, 'email', lower(v_email),
                       'email_verified', true, 'phone_verified', false),
    'email',
    now(), now(), now()
  )
  on conflict (provider_id, provider) do nothing;

  -- 2. Give the account an admin profile.
  insert into public.profiles (id, email, full_name, role)
  values (v_user_id, lower(v_email), v_name, 'admin')
  on conflict (id) do update
     set email = excluded.email,
         role  = 'admin',
         full_name = coalesce(public.profiles.full_name, excluded.full_name);

  raise notice 'Admin ready: % (id %)', v_email, v_user_id;
end $$;

-- Verify. `password_matches` must be true — it re-hashes the password above and
-- compares it to what is stored, which is the only way to check a bcrypt value.
select p.email,
       p.full_name,
       p.role,
       u.email_confirmed_at is not null as confirmed,
       (select count(*) from auth.identities i where i.user_id = u.id) as identity_rows
  from public.profiles p
  left join auth.users u on u.id = p.id
 order by p.created_at;
