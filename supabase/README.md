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

## 2. Create the first staff user

**Authentication → Users → Add user**. Use `sci.surajit@gmail.com` with the
dashboard password, tick *Auto Confirm User*.

The `handle_new_user` trigger creates a `profiles` row with role `viewer`;
`0003_bootstrap_admin.sql` raises that account to `admin`. Every other new
user starts as `viewer` and can be promoted in **Dashboard → Team & Access**.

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
