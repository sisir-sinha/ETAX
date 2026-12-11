# ETAX — Tax, VAT & Financial Consulting (Bangladesh)

A **Vue 3 + Vite** single-page application for ETAX, a Dhaka-based
tax / VAT / audit consultancy. It is a modern rebuild of the **Consultax**
template preserved in this repo (`templates.thememodern.com/consultax/`),
rebranded for the Bangladeshi market.

## Stack

| Original (Consultax)      | This build                                                  |
| ------------------------- | ----------------------------------------------------------- |
| jQuery + Bootstrap        | **Vue 3** (`<script setup>`, Composition API)                |
| Revolution Slider, Slick  | **Swiper 11** (`swiper/vue` components)                      |
| Isotope filters           | Reactive `computed` filtering                                |
| CountTo / skill bars      | `IntersectionObserver` + `requestAnimationFrame`             |
| Font Awesome 4 (local)    | **Font Awesome 6 Pro** via CDN                               |
| 17 static HTML pages      | `vue-router` (history mode) — clean URLs, no `#`             |
| Jekyll / GH Pages         | **Vite build → Vercel** (`vercel.json` SPA rewrite)          |

## Structure

```
index.html              # Vite entry shell (fonts + FA CDN)
vercel.json             # build config + SPA rewrite + cache headers
src/
  main.js               # app bootstrap
  App.vue               # layout: header, <RouterView/>, footer, modals, toast
  router/index.js       # public routes + auth guard + document titles
  router/dashboard.js   # /dashboard routes (lazy-loaded, staff only)
  data/site.js          # bundled default content (fallback + seed source)
  assets/css/style.css  # design system (palette, layout, components)
  assets/css/app.css    # small Vue-specific adjustments
  lib/utils.js          # validators, BDT formatter, AOS stagger helper
  lib/leads.js          # lead form wrapper over the public API
  lib/supabase.js       # browser client (publishable key only)
  lib/api.js            # dashboard CRUD, analytics & report queries
  lib/public-api.js     # tracking, lead, comment endpoints for the public site
  stores/site.js        # reactive site content hydrated from Supabase
  stores/auth.js        # staff session, roles, audit helper
  stores/ui.js          # tiny reactive store: modals, drawer, search, toast
  components/           # header, footer, cards, forms, modals, calculator…
  components/admin/     # dashboard widgets: charts, field renderer, pickers
  layouts/DashboardLayout.vue
  views/admin/          # 13 dashboard screens (see below)
  views/                # one component per route
public/images/          # all artwork (copied from the original template)
supabase/migrations/    # schema, RLS, reporting RPCs
supabase/setup-all.sql  # all of the above in one paste-able script
supabase/tests/         # SQL harness: real Postgres + RLS assertions
supabase/seed.sql       # generated starting content
```

## Pages (clean URLs)

| Route                | Page                                                              |
| -------------------- | ----------------------------------------------------------------- |
| `/`                  | Home — hero slider, features, mission, services, counters, filters, calculator, testimonials, call-back, news, and trusted client cards |
| `/about`             | Story, mission / values / motto, 25-year stats, leadership        |
| `/services`          | Services grid + FAQ                                               |
| `/service/:slug`     | Service detail: deliverables, performance bars, FAQ               |
| `/projects`          | Case studies with category filter                                 |
| `/project/:slug`     | Case study detail: gallery, results, client quote, prev/next      |
| `/blog`              | News with live search + category filter                           |
| `/post/:slug`        | Article + working comments (localStorage)                         |
| `/team`              | Team grid with profile modals + testimonials                      |
| `/contact`           | Offices (Dhaka, Chattogram, Sylhet), contact form, map, FAQ       |

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build
```

## Admin dashboard

Everything on the public site — hero slides, features, services, case studies,
posts, team, testimonials, stats, steps, offices, trusted client cards and the site
settings (phone, e-mail, address, opening hours, social links) — is stored in
Supabase and edited from the dashboard at **`/dashboard`**. Nothing is
hard-coded in the templates; `src/data/site.js` is only the seed / offline
fallback.

| Route | Screen |
| --- | --- |
| `/dashboard` | Overview: KPIs, 30-day chart, recent leads & activity |
| `/dashboard/analytics` | Traffic by day, top pages, referrers, devices |
| `/dashboard/content` | Content studio — pick a collection |
| `/dashboard/content/:collection` | List + create/edit/delete items, draft ↔ published, reorder |
| `/dashboard/media` | Upload, browse, copy URL, delete images |
| `/dashboard/leads` | Quote / callback / contact / subscriber inbox, statuses, CSV export |
| `/dashboard/comments` | Approve, spam, delete reader comments |
| `/dashboard/reports` | Date-range report, monthly summary, print & CSV |
| `/dashboard/settings` | Site name, contacts, social links, integrations |
| `/dashboard/team` | Staff users, roles (admin only) |
| `/dashboard/audit` | Append-only audit trail (admin only) |

Access is guarded by a `vue-router` navigation guard and, more importantly, by
row-level security in Postgres — the API rejects anything the signed-in user's
JWT is not allowed to do.

## Security

* Only the **publishable** Supabase key ships to the browser. The signed-in
  user's JWT is sent as `Authorization: Bearer <access_token>` and Postgres
  decides every read/write from it; tokens auto-refresh.
* Anonymous visitors can read published content and write leads, comments and
  page views — nothing else. `editor`/`admin` write content; only `admin`
  changes roles or deletes permanently.
* Dashboard actions are recorded in `audit_log` and surfaced at
  `/dashboard/audit`.
* A strict Content-Security-Policy, HSTS and `nosniff` are set in
  `vercel.json`; there is no inline script anywhere in the build.

See **`supabase/README.md`** for the one-time database setup.

## Forms & leads

Forms validate in the browser and post to the `leads` table
(`kind`: `quote` · `callback` · `contact` · `subscriber`). Without Supabase
credentials configured they fall back to `localStorage` so a static deploy
still works, and the dashboard tells you it is running on bundled content.

## Environment

Locally create `.env`; on Vercel set the same two variables under *Project →
Settings → Environment Variables*:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

Never use a service-role key: anything prefixed `VITE_` is public.

## Deployment

`vercel.json` pins the Vite preset, `npm run build` and `dist/` output, and
rewrites every path to `index.html` so history-mode URLs survive refreshes
and deep links. Push to the production branch (or run `vercel --prod`) and
Vercel builds and serves the site.


## ImgBB image hosting

Image uploads in the dashboard are proxied through the Vercel function at `/api/imgbb-upload`. The ImgBB API key is server-only and must be configured as the Vercel environment variable `IMGBB_API_KEY` (do not prefix it with `VITE_` or put it in source control). The endpoint verifies the Supabase user and requires an `admin` or `editor` profile. Images are limited to 3 MB; PDFs continue to use Supabase Storage (8 MB max). The media table stores public image URLs and metadata.
