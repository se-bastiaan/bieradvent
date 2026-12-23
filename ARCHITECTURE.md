# 📐 Architecture — Beer Adventbox

This document describes the technical architecture, security invariants, data model, and build-time white-label theming of **Beer Adventbox**.

> 🗺️ For visual diagrams of the system architecture, user flows, and data relations: see [docs/application-overview.md](./docs/application-overview.md).

---

## Overview

Beer Adventbox is a single-container web application:

- **Production**: a multi-stage [Dockerfile](./Dockerfile) builds the Vue 3 SPA with Vite and copies `dist/` to `/pb/pb_public`. PocketBase serves both the API (`/api/*`) and the frontend on the same origin.
- **Database & Auth**: PocketBase (SQLite) with migrations in `backend/pb_migrations/` and server-side JavaScript hooks in `backend/pb_hooks/`.
- **White-Labeling**: `BRAND` selects a `brand-assets/<BRAND>/` folder whose `brand.json` (name, tagline, locale, theme) and artwork are baked into CSS, `index.html`, and the JS bundle during the frontend build (zero runtime fetch or theme flash) and read by PocketBase for localized branded emails.

---

## Tech Stack

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend** | Vue 3 (`<script setup>`), TypeScript, Vite | SPA, reactive UI |
| **Styling & UI** | Tailwind CSS v4 + daisyUI 5 + Heroicons | Semantic tokens, high-contrast dark theme |
| **State & Routing** | Pinia + Vue Router | Auth, beers, reviews, auth/admin route guards |
| **Rich Text** | TipTap (`@tiptap/vue-3`, `@tiptap/starter-kit`) | Brewery stories in the admin panel |
| **Visuals** | Canvas Confetti, HTML5 Canvas | Review confetti and Wrapped PNG poster |
| **Backend** | PocketBase v0.43.1 (`pb_hooks/` + `pb_migrations/`) | REST API, OTP auth, blind-rating rules, emails |
| **Testing** | Vitest + Vue Test Utils + `node:test` | Frontend unit/integration tests & backend hook tests |

---

## Security & Fair-Play Design

1. **Invite-only & passwordless OTP login**:
   - Public registration is disabled; only admins can create new `users` records (`createRule`).
   - Users sign in with a one-time 6-digit email code (`auth_emails.pb.js`) and receive a welcome email upon invitation (`account_created.pb.js`).
2. **Server-enforced blind ratings**:
   - API rules on `reviews` prevent non-admins from reading other users' reviews for a beer until they have submitted their own review for that beer.
   - For the preview ("who has already tasted?"), `reviews.pb.js` exposes an authenticated endpoint `GET /api/custom/beer-reviewers/{beerId}` returning only `id`, `user`, `userName`, and `userAvatar` (never scores or comments).
   - `reviews.pb.js` overwrites `userName` server-side from the authenticated user record to prevent spoofing.
3. **Hidden future doors**:
   - The `beers` collection hides future beers based on `unlock_date`.
   - `GET /api/custom/secret-beers` (`beers.pb.js`) returns only deduplicated non-secret `unlock_date` stubs so the calendar can render locked doors without leaking beer metadata or spoiling secret bonus beers (`secret = true`).
4. **XSS protection**:
   - TipTap HTML descriptions are sanitized with DOMPurify before rendering.
   - Email templates escape all dynamic values (`escapeHtml` in `email_layout.js`).

---

## Build-Time White-Labeling & Theming

A single `BRAND` environment variable (default: `default`) selects a folder under `brand-assets/<BRAND>/` containing `brand.json` and logo/icon/mascot artwork (see [.env.example](./.env.example)):

- **Frontend (`frontend/vite.config.ts` + `frontend/src/services/brand.ts` + `frontend/src/i18n/`)**:
  - Merges `brand-assets/default/brand.json` with `brand-assets/<BRAND>/brand.json` (`name` defaults to `Speciaalbier` → `Speciaalbier Adventbox`, `tagline`, optional `bannerSubtitle`, `locale` (`nl` | `en`, default `nl`), and `theme.*` hex colors validated as `#RRGGBB`).
  - A Vite plugin injects `:root` CSS variables directly into `src/style.css` (including a derived Tailwind v4 `--color-amber-200..950` scale via `color-mix(in oklch, ...)` when `theme.primary` differs from default amber), updates `index.html` (`<html lang>`, `<title>`, `theme-color`, OG tags) and `site.webmanifest`, overlays `brand-assets/<BRAND>/` assets onto `brand-assets/default/` (with single-logo fallback), and statically defines `__BRAND_CONFIG__`.
- **Backend (`backend/pb_hooks/brand_config.js` + `email_i18n.js` + `email_layout.js`)**:
  - Reads the same `BRAND` env var and `brand-assets/<BRAND>/brand.json` (falling back to `brand-assets/default/brand.json`) for localized OTP and welcome emails; the [Dockerfile](./Dockerfile) copies the resolved `brand.json` files into `/pb/brand-assets/` and bakes `ENV BRAND=${BRAND}`.
- **AGPL Source Sharing (`SOURCE_URL` + `frontend/src/services/source.ts` + `AppFooter.vue`)**:
  - `SOURCE_URL` (build arg / env var, defaulting to `https://git.wolkk.nl/sebastiaan/bieradvent` and auto-populated from the repository URL in CI) is validated as `http://` or `https://` at build time, exposed via `__SOURCE_URL__`, and surfaced globally in `AppFooter.vue` with a direct link and AGPL-3.0 license modal.

---

## Project Structure

```text
bieradvent/
├── .github/workflows/              # Shared by GitHub Actions and Gitea Actions (fallback; keep .gitea/workflows/ absent)
│   └── ci-cd.yml                   # CI/CD: checks, Docker build/push (Gitea registry or ghcr.io) & deploy webhook
├── Dockerfile                      # Multi-stage build (Vite + PocketBase)
├── compose.yaml                    # Production with prebuilt image
├── compose.local.yaml              # Local build with white-label build args
├── .env.example                    # Example configuration for BRAND and SOURCE_URL
├── LICENSE                         # GNU AGPL-3.0-or-later
├── README.md
├── ARCHITECTURE.md
├── brand-assets/
│   ├── default/                    # Default open-source brand (brand.json + generic beer icons)
│   └── egelbier/                   # Egel Bier brand (brand.json + hedgehog assets, All Rights Reserved)
├── docs/
│   ├── organise-your-own.md        # Step-by-step guide to organising your own beer advent
│   ├── getting-started.md          # Local development, seeding & dev commands
│   ├── deployment.md               # Docker Compose, white-labeling, SMTP & backups
│   └── application-overview.md     # Visual application overview with diagrams
│
├── backend/
│   ├── pb_hooks/
│   │   ├── account_created.pb.js   # Welcome email when a participant is created
│   │   ├── auth_emails.pb.js       # Branded OTP login email
│   │   ├── beers.pb.js             # GET /api/custom/secret-beers
│   │   ├── brand_config.js         # Env config for email branding, locale & colors
│   │   ├── email_i18n.js           # Localized email copy (nl / en)
│   │   ├── email_layout.js         # Shared HTML email layout + escaping
│   │   └── reviews.pb.js           # GET /api/custom/beer-reviewers/{beerId} + anti-spoofing
│   ├── pb_migrations/              # PocketBase schema & API rule migrations
│   ├── test/
│   │   └── pb_hooks.test.mjs       # Unit tests for PocketBase hooks (node:test)
│   ├── package.json
│   └── seed.ts                     # Dev-only seed script (24 beers + demo accounts)
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts              # Build-time brand & theme plugin
    ├── vitest.config.ts
    └── src/
        ├── App.vue
        ├── main.ts
        ├── style.css               # Tailwind v4 + daisyUI 5 base theme
        ├── router/index.ts         # Routes + auth/admin guards + dynamic titles
        ├── stores/                 # Pinia stores (auth, beers, reviews)
        ├── services/               # pocketbase, brand, source, auth, dates, ebcColor, wrapped*
        ├── components/
        │   ├── wrapped/            # Wrapped viewer + 4 chapter slides + animations
        │   └── *.vue               # Navbar, AppFooter, TodayBeerHero, AdventGrid, ReviewForm, etc.
        ├── views/                  # Home, BeerDetail, Login, Wrapped, Admin*
        └── test/                   # Vitest unit & integration tests
```

---

## PocketBase Data Model

### `beers`
| Field | Type | Description |
| :--- | :--- | :--- |
| `unlock_date` | Date | Unlock date |
| `secret` | Bool | Hide locked door from `/api/custom/secret-beers` until unlocked (for surprise bonus beers) |
| `name` | Text | Beer name |
| `brewery` | Text | Brewery |
| `style` | Text | Beer style (e.g. Imperial Stout, Tripel, NEIPA) |
| `abv` | Number | Alcohol by volume (%) |
| `ibu` | Number | International Bitterness Units |
| `ebc` | Number | Color value (0–120+, used for EBC visualization & beer soul color) |
| `serving_temp` | Text | Recommended serving temperature |
| `food_pairing` | Text | Food pairing suggestion |
| `tasting_notes` | Text | Short tasting notes |
| `description` | Editor | Full brewery story (HTML via TipTap) |
| `image` | File | Bottle or glass photo (with thumbnails) |
| `image_focus_x` / `image_focus_y` | Number | Optional focal point (0–100) for cropping |

### `reviews`
| Field | Type | Description |
| :--- | :--- | :--- |
| `beer` | Relation → `beers` | Linked beer |
| `user` | Relation → `users` | Taster |
| `userName` | Text | Server-side synchronized profile snapshot |
| `score` | Number | Score `0.0–10.0` |
| `comment` | Text | Tasting notes |
| `taste_aroma` | Text | Comma-separated flavor tags |

### `users`
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | Text | Participant name |
| `email` | Email | Email address (for OTP login) |
| `role` | Select (`admin` / `user`) | Admin role |

---

## Local Development & Seed Data

`pnpm --dir backend seed` populates a local PocketBase instance with 24 sample beers and demo accounts (for local development only; URL and superuser credentials can be overridden via `PB_URL`, `SUPERUSER_EMAIL`, `SUPERUSER_PASS`):

| Role | Email |
| :--- | :--- |
| **Superuser** | `admin@example.com` |
| **Admin** | `bierista@example.com` |
| **Tasters** | `proever@example.com`, `emma@example.com` |
