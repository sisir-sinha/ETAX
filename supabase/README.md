# ETAX CMS — Supabase setup

Homepage content is managed in **Dashboard → Content** (hero slides, What do we do?, calculator rules, services, stats, testimonials, trusted client cards and Latest News cards) and **Dashboard → Site settings** (section visibility, navigation links, footer and business details). The public site works without a backend (it falls back to `src/data/site.js`).
To switch on the live CMS — editable content, leads, media and analytics —
run the SQL below once in the supplied Supabase project.

## 1. Apply the migrations

Open **Supabase → SQL Editor → New query** and run, in order:

| File | What it does |
| --- | --- |
| `supabase/migrations/0001_schema.sql` | Tables (`profiles`, `content`, `media`, `leads`, `comments`, `audit_log`, `site_settings`, `page_views`), role helpers (`is_staff()`, `is_admin()`, `current_role()`), row-level security for every table, the `media` storage bucket + policies, and the `handle_new_user` trigger. |
| `supabase/migrations/0002_reports.sql` | Reporting RPCs: `dashboard_overview()`, `timeseries()`, `top_pages()`, `monthly_report()`, and `set_user_role()` (admin-only, audit-logged). |
| `supabase/migrations/0003_bootstrap_admin.sql` | Promotes the initial bootstrap account to `admin`. Run it **after** that user has signed up / been created in Authentication → Users. |
| `supabase/migrations/0004_homepage_controls.sql` | Adds non-destructive defaults for editable home-page sections, menu and footer in `site_settings`. Existing values are preserved. |
| `supabase/migrations/0005_content_editor_controls.sql` | Adds What-do-we-do and income-tax-calculator editors to **Dashboard → Content**. Seeds from existing site settings so current copy and tax values are preserved. |

All five are idempotent — re-running them is safe.

Then load the starting content (63 rows: services, case studies, posts, team,
testimonials, hero slides, features, steps, offices, partners, stats, and the
site settings):

```bash
npm run seed:sql          # regenerate supabase/seed.sql from src/data/site.js
# paste supabase/seed.sql into the SQL editor and run it
```

The homepage calculator accepts assessment year (2026–27 or 2027–28), taxpayer category, location, annual taxable income, net assets, AIT/TDS, first-return status, eligible disabled dependants, qualifying investment and life-insurance details. It calculates progressive slab tax, investment rebate, minimum tax, surcharge and remaining payable / excess credit. The All Content calculator entry controls categories, thresholds, brackets, year-specific rebate rates and caps, minimum tax values, surcharge thresholds and the disclaimer. Current defaults are based on the linked Bangladesh taxation calculator and its summarized schedules; an administrator should verify every value against the Finance Act and current NBR guidance before publishing. This is an estimate, not tax advice or a substitute for a filed return.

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
