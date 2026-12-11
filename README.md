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
  router/index.js       # routes + document titles
  data/site.js          # ALL content: services, case studies, posts, team…
  assets/css/style.css  # design system (palette, layout, components)
  assets/css/app.css    # small Vue-specific adjustments
  lib/utils.js          # validators, BDT formatter, AOS stagger helper
  lib/leads.js          # form persistence (+ optional Supabase REST)
  stores/ui.js          # tiny reactive store: modals, drawer, search, toast
  components/           # header, footer, cards, forms, modals, calculator…
  views/                # one component per route
public/images/          # all artwork (copied from the original template)
supabase/leads.sql      # optional table for live lead capture
```

## Pages (clean URLs)

| Route                | Page                                                              |
| -------------------- | ----------------------------------------------------------------- |
| `/`                  | Home — hero slider, features, mission, services, counters, filters, calculator, testimonials, call-back, news, partners |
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

## Edit content

Everything text/image-based lives in **`src/data/site.js`** — services,
case studies, posts, team, testimonials, offices and stats. Images are in
`public/images/` (referenced as `/images/…`).

## Forms & leads

Forms validate in the browser and store submissions in `localStorage`, so
the static deploy works with no backend. To also capture leads in a real
database, create the table in `supabase/leads.sql` and set two environment
variables (locally in `.env`, on Vercel under *Project → Settings →
Environment Variables*):

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

Submissions are then POSTed to `/rest/v1/leads` (row-level security allows
anonymous inserts only — never reads).

## Deployment

`vercel.json` pins the Vite preset, `npm run build` and `dist/` output, and
rewrites every path to `index.html` so history-mode URLs survive refreshes
and deep links. Push to the production branch (or run `vercel --prod`) and
Vercel builds and serves the site.
