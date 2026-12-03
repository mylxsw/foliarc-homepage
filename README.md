# Foliarc Homepage

The [official website for Foliarc](https://foliarc.app): an early-bird waitlist landing page with a real backend.

> This repository (the website) is open source. Foliarc itself is a paid, closed-source app.

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4, icons from `lucide-react` (the same Lucide set the app uses through `MMIcons`).
- **Backend**: a Cloudflare Worker (`worker/index.ts`) serving `/api/*`, with **Cloudflare D1** for storage. The Worker serves pre-rendered pages and files through Workers Static Assets.
- **Dev server**: `@cloudflare/vite-plugin` runs the Worker and a local D1 inside `vite dev`, so `/api/waitlist` works locally exactly as in production.

## Project layout

```
src/
  App.tsx                    page composition
  components/
    Navbar, Hero, Scenarios, FeatureReading, FeatureAI,
    FeatureMindmap, FeatureStudySet, Pricing, FAQ, FinalCTA,
    WaitlistForm, Footer, Reveal, ScaledMock
    mocks/                   high-fidelity rebuilds of the real app UI
                             (workspace, sidebar, reader, selection toolbar,
                             AI assistant panel, mind map + organize, study sets)
  lib/waitlist.tsx           shared form state, POST /api/waitlist
  styles/app-kit.css         app UI kit, tokens from packages/mm_design
worker/
  index.ts                   GET /api/health, POST /api/waitlist
  email.ts                   email normalization + validation (shared with the browser)
migrations/
  0001_create_waitlist.sql   waitlist_signups table
scripts/prerender.tsx        generates the localized HTML and checks the sitemap
wrangler.jsonc               Worker, assets and D1 binding
```

## Local development

Requires Node.js 22+.

```bash
npm install
npm run db:migrate:local     # creates the local D1 (in .wrangler/state)
npm run dev                  # http://localhost:5173 (site + /api/* + local D1)
```

Inspect local sign-ups:

```bash
npx wrangler d1 execute foliarc-waitlist --local \
  --command "SELECT id, email, locale, utm_source, country, created_at FROM waitlist_signups ORDER BY id DESC LIMIT 20"
```

If you skip the migrations, `POST /api/waitlist` answers `503 storage_unavailable`. `GET /api/health` checks both waitlist tables. The production Turnstile widget only accepts the two production hostnames, so a successful local signup needs a mocked Siteverify response.

Useful URL parameters: `?still` (no scroll animations, used for screenshots), `?fresh` (ignore the "already joined" state remembered in this browser), `?ai=verify` (open the AI demo on web verification), `?org=before` (open the mind map demo before organizing).

## Deploy to Cloudflare (free plan)

```bash
npx wrangler login
npx wrangler d1 create foliarc-waitlist
#   → copy the printed database_id into wrangler.jsonc (d1_databases[0].database_id)
npm run db:migrate:remote
npm run deploy               # vite build + wrangler deploy
```

The production custom domain, `foliarc.app`, is managed under *Workers & Pages → foliarc-homepage → Settings → Domains & Routes*. Leave `route` and `routes` out of `wrangler.jsonc` to keep domain management in the dashboard.

Production uses URL-based languages. Simplified Chinese is at `/`, English at `/en/`, and Traditional Chinese at `/zh-tw/`. Each language has five entity pages. The build writes their HTML and localized 404 pages to `dist/client`. Browsers hydrate that HTML with the same route.

When adding or changing a canonical route, update `src/lib/routes.ts` and the official URLs in `public/llms.txt`. Update the sitemap date in `scripts/prerender.tsx` for significant content revisions, then run `npm run sitemap`.

In the Cloudflare zone, Always Use HTTPS is enabled. A proxied `www` CNAME and a Single Redirect send visitors to `https://foliarc.app` with a 301, preserving the path and query string.

### View or export the production waitlist

In the Cloudflare dashboard, open **Storage & databases → D1 SQL Database → foliarc-waitlist → Console**. To view the 20 most recent signups from a terminal, run:

```bash
npx wrangler d1 execute foliarc-waitlist --remote \
  --command "SELECT email, utm_source, country, created_at FROM waitlist_signups ORDER BY id DESC LIMIT 20"
```

To export the full table as SQL, run:

```bash
npx wrangler d1 export foliarc-waitlist --remote --table waitlist_signups --output waitlist.sql
```

### Apprise Telegram notifications

The Worker sends a background notification to the configured Apprise `event` tag after each new signup. Set the production Worker secret with:

```bash
npx wrangler secret put APPRISE_BASIC_AUTH
```

Enter the Apprise credential in `username:password` format when prompted. You can also add it as a Secret under **Workers & Pages → foliarc-homepage → Settings → Variables and Secrets**. Notifications start when the secret is set. The Apprise tag should point to a private Telegram destination because notifications contain signup email addresses.

## API

### `POST /api/waitlist`

Body (JSON or form-encoded):

| field | required | notes |
| --- | --- | --- |
| `email` | yes | trimmed, NFKC-normalized, lower-cased, then validated |
| `turnstileToken` | yes | single-use Turnstile token verified by the Worker |
| `company` | no | honeypot; leave empty |
| `locale`, `referrer`, `utm_source`, `utm_medium`, `utm_campaign` | no | sent automatically by the site |

`country` comes from `request.cf.country`, `user_agent` from the request header.

| status | body |
| --- | --- |
| `201` | `{ ok: true, status: "joined", message }` |
| `200` | `{ ok: true, status: "already_joined", message: "这个邮箱已预约，$9.99 首发买断价已为你保留。" }`. A repeat email is not an error and reveals nothing about the earlier sign-up |
| `422` | `{ ok: false, error: "invalid_email" }` |
| `400` | `{ ok: false, error: "bad_request" }` (malformed or > 4 KB body) |
| `400` | `{ ok: false, error: "disposable_email" }` or `{ ok: false, error: "captcha_required" }` |
| `403` | `{ ok: false, error: "captcha_failed" }` |
| `429` | `{ ok: false, error: "rate_limited" }` (the zone WAF can also return its own 429) |
| `503` | `{ ok: false, error: "storage_unavailable" }` (no D1 binding or table) |
| `503` | `{ ok: false, error: "captcha_unavailable" }` |

The Worker caps each IP at 5 requests per 10 minutes and 50 per 24 hours. D1 stores IP hashes and timestamps for this check. The zone WAF separately limits bursts on `foliarc.app`. The browser loads the public sitekey from `.env.production`. Set `TURNSTILE_SECRET_KEY` with `wrangler secret put` for the production Worker.

### `GET /api/health`

`{ ok, service, database, time }`

## Scripts

| script | what it does |
| --- | --- |
| `npm run dev` | Vite dev server with the Worker and local D1 |
| `npm run build` | type-check, bundle assets, and pre-render pages to `dist/client` |
| `npm run sitemap` | regenerate the route and language entries in `public/sitemap.xml` |
| `npm run typecheck` | type-check only |
| `npm run preview` | serve the production build with the Worker |
| `npm run db:migrate:local` / `db:migrate:remote` | apply `migrations/` |
| `npm run deploy` | build and deploy with Wrangler |

## License

The website source code is released under the MIT License. The Foliarc name, logo and product screenshots are not covered by it.
