# 🍺 Craft Beer Advent Calendar

An open-source, white-label web application for a **Craft Beer Advent Calendar** (build-time localized in Dutch & English).

Built around a single compact Docker container (PocketBase + Vue 3 SPA): a new door unlocks each day, tasters rate beers through a **server-enforced blind-review system**, and at the end of December (or via the simulator) every participant gets a personal **Wrapped** summary with a shareable PNG poster.

## 📚 Documentation

- 🎁 **[Organise Your Own Beer Advent](./docs/organise-your-own.md)** — End-to-end organiser's guide: hosting, buying & wrapping beers, entering them in `/admin`, distributing boxes, and inviting participants.
- 🚀 **[Getting Started (Local Development)](./docs/getting-started.md)** — Prerequisites, installation, seeding demo data, testing OTP locally, and dev commands.
- 🐳 **[Deployment & Operations](./docs/deployment.md)** — Production deployment with Docker Compose, custom white-label builds, SMTP/superuser setup, backups, and upgrades.
- 🗺️ **[Application Overview](./docs/application-overview.md)** — Visual diagrams of the system architecture, OTP login, hidden doors, blind ratings, data model, and white-labeling flow.
- 📐 **[Technical Architecture](./ARCHITECTURE.md)** — Directory layout, security invariants, and PocketBase schema reference.

---

## ✨ Features

1. **Beer of the Day Front & Center**:
   - Large, touch-friendly hero card at the top of the home page showing today's beer with photo, brewery, style, ABV, and tasting notes.
   - High-contrast dark theme optimized for mobile readability.
2. **Advent Calendar Grid**:
   - Flexible number of doors with locked/unlocked states, multi-beer day support, countdown timer, and status badges.
   - Future doors are protected server-side via PocketBase API rules and `/api/custom/secret-beers`.
3. **Fair-Play Blind-Review System**:
   - Score from **1 to 10**, flavor tags, and tasting notes.
   - **Enforced server-side**: other participants' scores and comments stay hidden until you submit your own review.
4. **Personal Wrapped (`/wrapped`)**:
   - 4-part year-in-review story featuring favorite beers, community comparison, fun statistics, and a shareable PNG poster.
5. **Invite-Only Participant Management & Admin Panel (`/admin`)**:
   - No public signup; admins invite participants by name and email.
   - 100% passwordless login via email OTP codes.
   - Beer management with WYSIWYG editor, image focal point picker, and specs (ABV, IBU, EBC, serving temp, food pairing).
6. **Build-Time White-Labeling, Custom Logos & Localization**:
   - Select a brand folder with `BRAND=<name>` (`brand-assets/<name>/brand.json` + logos/mascots); brand name, tagline, locale (`nl` | `en` via `vue-i18n`), theme colors, and artwork are baked in at build time and reused by PocketBase for localized branded emails.

---

## 🚀 Tech Stack

- **Frontend**: Vue 3 (`<script setup>`), TypeScript, Vite, Pinia, Vue Router
- **Styling & UI**: Tailwind CSS v4 + daisyUI 5 + Heroicons
- **Editor & Visuals**: TipTap WYSIWYG, Canvas Confetti, HTML5 Canvas (Wrapped share PNG)
- **Backend & Database**: PocketBase (standalone Go binary with SQLite, JS hooks & migrations)

---

## 🐳 Quick Start: Self-Hosting with Docker

The Docker image runs a single process: PocketBase serves both the REST API and the built Vue SPA on the same origin.

```bash
# Prebuilt image (recommended for production)
docker compose up -d

# Custom white-label via your own fork + GitHub Actions (recommended for custom brands)
IMAGE_NAME=ghcr.io/<your-username>/<your-repo> docker compose up -d

# Or build a custom white-label image locally
cp .env.example .env
docker compose -f compose.local.yaml up -d --build
```

Then create a superuser and configure `Application URL` and SMTP at `http://<server>:7090/_/`.

👉 **Full guide (white-label variables, first-time setup, backups, upgrades & troubleshooting):** see [docs/deployment.md](./docs/deployment.md).

---

## 🛠️ Quick Start: Local Development

```bash
pnpm --dir frontend install
pnpm --dir backend install
pnpm --dir backend download

# Terminal 1 — Start PocketBase (applies migrations automatically)
pnpm dev:backend

# Terminal 2 — Optional: seed 24 sample beers & demo accounts
pnpm --dir backend seed

# Terminal 2 — Start frontend at http://localhost:5173/
pnpm --dir frontend dev
```

👉 **Full developer guide (demo accounts, testing OTP locally, white-labeling & test commands):** see [docs/getting-started.md](./docs/getting-started.md).

---

## 📄 License

The source code of this project is licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)** — see [LICENSE](./LICENSE) for the full license text.

**Excluded brand assets:** The Egel Bier hedgehog logo, icon, and mascot artwork files in [`brand-assets/egelbier/`](./brand-assets/egelbier/LICENSE) are **excluded from AGPL-3.0-or-later** and are **All Rights Reserved**. The default build (`BRAND=default`) uses the generic open-source beer mug/glass assets in `brand-assets/default/`, and you can create your own brand folder under `brand-assets/<your-brand>/`.
