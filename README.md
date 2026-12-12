# The Bookkeepers Marketplace: Public Website

The public face of **The Bookkeepers Marketplace**: marketing pages, the searchable
bookkeeper marketplace, training and pricing information, the contact form, and
sign-up / sign-in for every role. After signing in, users are handed off to the
dashboard for their role.

It is one of four apps that share the NestJS API (`theresamccoy_backend_nestjs`):

| App                           | Folder                              | Port     | Who it is for |
| ----------------------------- | ----------------------------------- | -------- | ------------- |
| **Public website (this app)** | `theresamccoy-website`              | **3000** | everyone      |
| Business-owner dashboard      | `theresa-business-owner-dashboard`  | 3001     | `business`    |
| Bookkeeper dashboard          | `theresamccoy-bookkeeper-dashboard` | 3002     | `bookkeeper`  |
| Admin dashboard               | `theresamccoy-admin-dashboard`      | 3003     | `admin`       |
| API (`/api/v1`)               | `theresamccoy_backend_nestjs`       | 5001     |               |

Built with **Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, NextAuth 4,
TanStack Query, React Hook Form + Zod**.

---

## Getting started

### Requirements

- **Node.js 22.22.x** and **npm 10.9.x** (`nvm use` reads `.nvmrc`). `.npmrc` sets
  `engine-strict=true`, so installs fail on other Node versions on purpose.
- The **API running** on `NEXT_PUBLIC_API_URL` (see the backend README), with
  `http://localhost:3000` in its `CORS_ORIGIN`.

### Install and run

```bash
nvm use                          # Node 22.22.2
npm ci                           # lifecycle scripts are disabled by .npmrc
cp example.env.local .env.local  # then fill in NEXTAUTH_SECRET (see below)
npm run dev                      # http://localhost:3000
```

Generate the session secret with `openssl rand -hex 32`. Use `localhost` everywhere
(not `127.0.0.1`), because the API's refresh cookie is host-specific.

> `npm run build && npm start` runs in **production mode**, which requires an HTTPS API
> URL and secure cookies. Use `npm run dev` for local work over plain HTTP.

### Environment variables

| Variable                                                                                                     | Purpose                                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`                                                                                        | API base including `/api/v1`, e.g. `http://localhost:5001/api/v1`. HTTPS in production.                                                                  |
| `NEXTAUTH_SECRET`                                                                                            | Unique random secret per environment.                                                                                                                    |
| `NEXTAUTH_URL`                                                                                               | This app's URL (`http://localhost:3000`).                                                                                                                |
| `NEXT_PUBLIC_WEBSITE_URL`                                                                                    | This site's public URL.                                                                                                                                  |
| `NEXT_PUBLIC_OWNER_DASHBOARD_URL`, `NEXT_PUBLIC_BOOKKEEPER_DASHBOARD_URL`, `NEXT_PUBLIC_ADMIN_DASHBOARD_URL` | Where each role is sent after signing in or signing up.                                                                                                  |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`                                                                             | reCAPTCHA v3 site key for sign-up and the contact form. Empty locally (the API then skips the check); required in production.                            |
| `NEXT_PUBLIC_MEDIA_URL`                                                                                      | Origin that serves uploaded photos (the API's `AWS_PUBLIC_BASE_URL`), so `next/image` may load them.                                                     |
| `INTERNAL_API_KEY`                                                                                           | **Server-only.** Lets server-rendered pages skip the API's per-IP rate limit. Must match the API's `INTERNAL_API_KEY`. Never prefix with `NEXT_PUBLIC_`. |

---

## Scripts

| Command                                          | Description                                 |
| ------------------------------------------------ | ------------------------------------------- |
| `npm run dev`                                    | Dev server on port 3000 (webpack)           |
| `npm run build`                                  | Production build                            |
| `npm start`                                      | Serve the production build on port 3000     |
| `npm run lint`                                   | ESLint                                      |
| `npm run type-check`                             | `tsc --noEmit`                              |
| `npm test` / `npm run test:watch`                | Jest + Testing Library                      |
| `npm run commit`                                 | Guided Conventional Commit (Commitizen)     |
| `npm run security:audit` / `security:signatures` | Dependency audit / registry signature check |

Before opening a PR: `npm run lint && npm run type-check && npm test && npm run build`.

---

## What is live and what is static

| Area                                                | Routes                                                                      | Source                                                                                                                                          |
| --------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Marketplace list                                    | `/marketplace`                                                              | **API**: `GET /bookkeeper`. Server-rendered; filters, sort and page live in the URL                                                             |
| Bookkeeper profile                                  | `/marketplace/[id]`                                                         | **API**: `GET /bookkeeper/:id` + `GET /reviews/user/:userId` (profile `_id`; 404 unless approved)                                               |
| Training                                            | `/training`                                                                 | Marketing copy, plus live courses (`GET /course/catalog/public`) and plans (`GET /subscribe`)                                                   |
| FAQ                                                 | home, contact, profile pages                                                | **CMS**: `GET /content/home` → section `faq` (items: title = question, description = answer). Built-in answers until an admin publishes content |
| Contact                                             | `/contact`                                                                  | `POST /contact` (reCAPTCHA)                                                                                                                     |
| Blog | `/blog`, `/blog/[slug]` | **API**: `GET /blog`, `GET /blog/:slug`. Markdown bodies are rendered by a safe built-in renderer (no raw HTML); https images and links only |
| Resources | `/resources` | **API**: `GET /blog?type=resource`; the download link comes from the post |
| Services | `/services` | **CMS**: `GET /content/services` (section key `services`), with built-in copy until published |
| Verify a certificate | `/verify`, `/verify/[id]` | **API**: `GET /certificate/verify/:id` (never cached; no contact details shown) |
| Newsletter | footer form, `/newsletter/confirm`, `/newsletter/unsubscribe` | **API**: `POST /newsletter/subscribe` (reCAPTCHA action `newsletter`), `GET /newsletter/confirm|unsubscribe?token=` (double opt-in) |
| Sitemap | `/sitemap.xml` | Static pages plus every published post |
| Sign up / log in / verify email / password recovery | `/signup`, `/login`, `/verify-email`, `/forgot-password`, `/reset-password` | API auth routes                                                                                                                                 |
| Landing, About, Apply                               | `/`, `/about`, `/apply`                                                     | Static marketing content                                                                                                                        |

Public marketplace pages never show contact details: the API strips them for
anonymous callers. "Invite to Interview" sends visitors to the business-owner dashboard.

---

## How it works

### Authentication

- **Sign up** (`bookkeeper` or `business`) → the API emails a 6-digit code →
  `/verify-email?mode=signup` → the user is signed in automatically and handed to
  their role's dashboard. (The password is held in memory only, never stored.)
- **Sign in** uses NextAuth credentials. An unverified account is routed to the code
  screen instead of failing.
- **Sessions refresh silently.** The API's refresh token is captured server-side at
  login and kept inside NextAuth's encrypted cookie (never in the browser-readable
  session). `src/lib/backend-session.ts` refreshes the access token shortly before it
  expires. If the refresh is rejected the session ends.
- Cookies are named per app (`tbm-website.*`) so the four apps don't overwrite each
  other's sessions on `localhost`.
- The header shows **Sign In**, or **Dashboard** and **Sign Out** for signed-in users.

### Public data

Marketplace, profile, catalog, plans and CMS content are fetched in Server Components
via `src/features/marketplace/server.ts`, cached with `revalidate` (60 s, 300 s for
catalog/plans). If the API is down, list pages show an error with a retry, and optional
sections (reviews, catalog, plans) simply hide. Filter values are parsed and bounded in
`src/features/marketplace/lib/filters.ts` before they reach the API.

### Security headers

`src/proxy.ts` sets a per-request CSP nonce and security headers on every response.
It allows Google reCAPTCHA only when `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` is set. See
[SECURITY.md](SECURITY.md) for the threat model.

---

## Project structure

```
src/
├── app/                      # routes: (auth)/, marketplace/, training/, about/, apply/, contact/, api/auth/
├── components/ui/            # shadcn/Radix primitives
├── features/
│   ├── auth/                 # login, signup, verify-email, recovery forms + API calls
│   ├── landing/              # home page sections, header, footer, FAQ
│   ├── marketplace/          # server fetchers, filters, view helpers, types
│   └── site-pages/           # about, apply, contact, marketplace, training, profile pages
├── lib/                      # api (axios), http helpers, backend-session, recaptcha, query-client, format
├── Providers/                # TanStack Query + NextAuth session providers
├── types/                    # next-auth typings, shared domain types
├── tests/                    # security and helper tests (feature tests sit beside their code)
└── proxy.ts                  # CSP + security headers
```

---

## Conventions

- **Features** are self-contained folders (`api/`, `components/`, `hooks/`, `types.ts`).
- **Commits** follow Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`,
  `chore:`, `security:` …), enforced by Commitlint. Husky runs lint-staged on commit;
  `npm run prepare` installs the hooks explicitly (install scripts are disabled).
- **Tests:** Jest + Testing Library; run `npm test`.
- **Dependencies:** installs use the frozen lockfile (`npm ci`); run
  `npm run security:audit` and `npm run security:signatures` before releases.
