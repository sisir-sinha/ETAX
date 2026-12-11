# ETAX CMS — Supabase setup

The public site works without a backend (it falls back to `src/data/site.js`).
To switch on the live CMS — editable content, leads, media and analytics —
run the SQL below once in the supplied Supabase project.

## 1. Apply the migrations

Open **Supabase → SQL Editor → New query** and run, in order:

| File | What it does |
| --- | --- |
| `supabase/migrations/0001_schema.sql` | Tables (`profiles`, `content`, `media`, `leads`, `comments`, `audit_log`, `site_settings`, `page_views`), role helpers (`is_staff()`, `is_admin()`, `current_role()`), row-level security for every table, the `media` storage bucket + policies, and the `handle_new_user` trigger. |
| `supabase/migrations/0002_reports.sql` | Reporting RPCs: `dashboard_overview()`, `timeseries()`, `top_pages()`, `monthly_report()`, and `set_user_role()` (admin-only, audit-logged). |
| `supabase/migrations/0003_bootstrap_admin.sql` | Promotes `sci.surajit@gmail.com` to `admin`. Run it **after** that user has signed up / been created in Authentication → Users. |

All three are idempotent — re-running them is safe.

Then load the starting content (61 rows: services, case studies, posts, team,
testimonials, hero slides, features, steps, offices, partners, stats, and the
site settings):

```bash
npm run seed:sql          # regenerate supabase/seed.sql from src/data/site.js
# paste supabase/seed.sql into the SQL editor and run it
```

## 2. Create the staff user(s)

**Authentication → Users → Add user**, tick *Auto Confirm User*.

The `handle_new_user` trigger creates the matching `profiles` row. Two rules
apply:

* **The first account in an empty project becomes `admin` automatically.** That
  solves the chicken-and-egg problem — promoting a user needs an admin, and a
  brand-new project has none.
* Every account after that starts as `viewer` and is promoted from
  **Dashboard → Team & Access** (admin only).

`0003_bootstrap_admin.sql` is an idempotent safety net that force-promotes the
known owner addresses (`sci.surajit@gmail.com`, `iadmin@etax.com.bd`) even if
those accounts predate the trigger. Re-run it any time; it only updates rows
that exist.

> **Order note:** if you run `setup-all.sql` *before* creating the accounts, its
> final `update ... where email in (...)` matches nothing. Either create the
> users first, or simply re-run `0003_bootstrap_admin.sql` afterwards — the
> first-account rule above also covers it.

Passwords are **never** stored in this repo. Set them in Supabase →
Authentication → Users; to change one later use the row's `⋯ → Reset password`,
or *Forgot password?* on the login page.

## 3. Sign in

Open `/dashboard/login`. Once signed in you land on `/dashboard`.

## How the security works

* The browser only ever holds the **publishable** key. `supabase-js` signs the
  user in and sends `Authorization: Bearer <access_token>` on every request;
  the access token is refreshed automatically and stored in
  `localStorage` under `etax_admin_session`.
* Postgres authorises each statement against the JWT via **row-level security**:
  * anonymous visitors can `select` only `status = 'published'` content and
    their own approved comments, and can `insert` leads, comments and page
    views — nothing else;
  * `editor`/`admin` can write content, media, leads, comments and settings;
  * only `admin` can change roles (`set_user_role`) and delete permanently.
* Every dashboard mutation is mirrored into `audit_log` (actor, action, entity,
  before/after detail), readable at `/dashboard/audit` by admins.
* `vercel.json` adds a strict CSP (`script-src 'self'`, `connect-src` limited to
  your Supabase project), HSTS, `nosniff` and a restrictive `Referrer-Policy`.

## Roles

| Role | Can do |
| --- | --- |
| `admin` | Everything, incl. team roles, permanent deletes, audit log |
| `editor` | Create/edit/publish content, media uploads, leads, comments, settings |
| `viewer` | Read-only access to the dashboard |


## Verifying the SQL before you run it

The migrations cannot be exercised against your live project from CI, so there
is a harness that spins up a throw-away PostgreSQL, emulates the bits of
Supabase the SQL touches (`auth`/`storage` schemas, `anon`/`authenticated`
roles), and proves the scripts work:

```bash
pip install pgserver
npm run test:sql
```

It checks a fresh install, that re-running is idempotent (so you can click
**Run** in the SQL editor twice without harm), that `setup-all.sql` works on an
empty database, that all 8 tables have RLS enabled with 19 policies, that
anonymous/editor/admin access is allowed and denied exactly as intended, and
that the reporting RPCs return the shapes the dashboard reads.

Latest result:

```
=== 1. individual migrations, fresh database ===   ✓
=== 2. idempotency: run everything twice ===       ✓
=== 3. one-paste setup-all.sql, fresh database ===  ✓  (and 2nd run ✓)
=== 4. contents after install ===                 61 content rows, 19 policies
=== 5. row-level security behaviour ===            8/8 denials correct
=== 6. reporting RPCs ===                          object,array,object,array
✓ all database checks passed
```


## Creating a staff account entirely in SQL

The normal route is **Authentication → Users → Add user**. Two things to know
before you reach for the Table Editor instead:

* **Do not paste rows into `profiles`.** Its `id` is a foreign key to
  `auth.users(id)`, so a pasted UUID that is not a real auth user fails with
  `violates foreign key constraint`. Supabase's *Import data* dialog is for CSV
  data, not for identity rows.
* **Sign-in checks `auth.users`, not `profiles`.** An account that exists only
  in `profiles` can never log in — Supabase Auth does not know about it.

If you would rather not click through the Auth UI, or an auth user exists
without a matching profile, run `supabase/scripts/create-admin-user.sql` in the
SQL editor. Change the two variables at the top first:

```sql
v_email    text := 'iadmin@etax.com.bd';
v_password text := '';        -- required: fill this in or the script refuses to run
```

The password default is **empty on purpose**. An earlier version defaulted to a
sentinel string such as `'CHANGE-ME'`, and because that literal also appeared in
the guard check, any find-and-replace could leave it in place as the real
password — producing an account that exists, looks perfect in the Users list and
in `profiles`, but cannot sign in. The script now raises
`Set v_password near the top of this script…` instead, so that failure mode is
impossible.

It will:

1. create the `auth.users` row with a bcrypt-hashed password (via
   `crypt(…, gen_salt('bf'))`) and `email_confirmed_at` set, so no confirmation
   e-mail is needed;
2. create the matching `auth.identities` row, which GoTrue requires for
   e-mail sign-in — without it the account exists but cannot authenticate;
3. upsert the `profiles` row with `role = 'admin'`.

It is idempotent: re-running it resets that account's password and re-asserts
the role instead of creating duplicates.

> Tested on PostgreSQL with the real `auth` schema shape plus a `handle_new_user`
> trigger: 60-character `$2a$10$` hash, `confirmed = true`, 1 identity row,
> `role = admin`, and a second run leaves exactly 1 user / 1 identity / 1 profile.
> The password round-trip itself (bcrypt verify) was checked separately, because
> the test PostgreSQL here has no `pgcrypto` binary.


## "Wrong e-mail or password" but the account is clearly there

A common trap: the Users list or `select * from profiles` shows the account with
`role = admin` and `confirmed = true`, yet sign-in fails. Two separate things are
being confused:

* `profiles` is just a table the app reads. It has **no** password column.
* The password lives in `auth.users.encrypted_password` as a bcrypt hash. It
  cannot be read back, only compared.

So a "perfect" profile row proves nothing about the password. Run
`supabase/scripts/reset-admin-password.sql`:

1. **PART A** prints the account's state and answers one question —
   `password_matches`: is the password you have been typing actually the stored
   one? If it is `false`, that is your answer.
2. **PART B** sets the hash to a password you choose, clears `banned_until`,
   sets `email_confirmed_at`, and inserts the `auth.identities` row GoTrue needs
   for e-mail sign-in. It then prints `password_matches` again.

The most frequent cause of this in practice: `create-admin-user.sql` was run
while the `'CHANGE-ME-before-running'` placeholder was still in it. The account
gets created correctly; only the password is not what you expect.

If you would rather not touch SQL, the Dashboard equivalent is
**Authentication → Users → `⋯` → Reset password** — that button performs the
same `encrypted_password` update.
