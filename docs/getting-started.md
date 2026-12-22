# 🚀 Getting Started (Local Development)

This guide helps you run **Bier Adventbox** locally in a few minutes for development, testing, and white-label customization.

> 🐳 Looking to self-host in production with Docker? See [docs/deployment.md](./deployment.md).  
> 🗺️ Want to see how all pieces fit together first? See [docs/application-overview.md](./application-overview.md) and [ARCHITECTURE.md](../ARCHITECTURE.md).

---

## Prerequisites

Make sure you have the following tools installed:

- **Node.js 26+**
- **pnpm 12** (`packageManager: pnpm@12.30.1`)
- **`curl` and `unzip`** (used to download the PocketBase binary)
- **Git**

---

## Quick Start

### 1. Clone the repository & enable git hooks

```bash
git clone <repository-url>
cd bieradvent

# Optional: enables the pre-commit hook (ESLint + Prettier on staged frontend files)
pnpm prepare
```

### 2. Install dependencies & download PocketBase

```bash
pnpm --dir frontend install
pnpm --dir backend install
pnpm --dir backend download
```

`pnpm --dir backend download` automatically fetches the pinned PocketBase binary (**v0.43.1**) for your OS and CPU architecture (`amd64`/`arm64`) and places it at `backend/pocketbase`.

### 3. Start the backend (PocketBase)

Start PocketBase in dev mode:

```bash
pnpm dev:backend
```

*(This runs `cd backend && ./pocketbase serve --http=127.0.0.1:8090 --dev`.)*

On first startup, all schema and security migrations in `backend/pb_migrations/` are applied automatically and the hooks in `backend/pb_hooks/` are loaded.

- PocketBase API: `http://127.0.0.1:8090/api/`
- PocketBase Admin UI: `http://127.0.0.1:8090/_/`

### 4. Seed demo data (optional)

Open a **second terminal** (while PocketBase is running) and load 24 sample beers and demo accounts:

```bash
pnpm --dir backend seed
```

The seed script creates the following accounts:

| Role | Email | Purpose |
| :--- | :--- | :--- |
| **Superuser** | `admin@example.com` | PocketBase Admin UI (`/_/`) — default password: `AdventEgel2026!` |
| **Admin** | `bierista@example.com` | In-app admin panel (`/admin`) via OTP |
| **Tasters** | `proever@example.com`, `emma@example.com` | Regular participants via OTP |

> **Tip:** You can override the target URL and superuser credentials using environment variables:
> ```bash
> PB_URL=http://127.0.0.1:8090 SUPERUSER_EMAIL=admin@example.com SUPERUSER_PASS=your-password pnpm --dir backend seed
> ```

### 5. Start the frontend

Start the Vite dev server:

```bash
pnpm --dir frontend dev
```

Open [http://localhost:5173/](http://localhost:5173/) in your browser. In development mode, the frontend connects to `http://127.0.0.1:8090` by default (overridable via `VITE_PB_URL`).

---

## Logging In & Exploring

### Passwordless OTP Authentication

Participants intentionally do **not** have passwords (`passwordAuth` is disabled via migration). Signing in uses a one-time **6-digit OTP code** sent by email (valid for 10 minutes; authenticated sessions last 30 days).

Testing locally without an external mail server:
1. Open `http://localhost:5173/inloggen` and enter e.g. `bierista@example.com` or `proever@example.com`.
2. In `--dev` mode, outgoing email activity and verification details appear in PocketBase's **terminal output (`stdout`)** (and in the PocketBase Logs under `/_/`).
3. To inspect the full HTML layout of welcome and OTP emails locally, run a local SMTP catcher such as [Mailpit](https://mailpit.axllent.org/) and configure it under **PocketBase Admin (`/_/`) → Settings → Mail settings**.

### Main Routes

| Route | Description | Access |
| :--- | :--- | :--- |
| `/` | Home page with Beer of the Day & 24-day advent calendar | Public (login required to review) |
| `/inloggen` | Passwordless login with 6-digit OTP code | Public |
| `/bier/:day` | Detail page for an unlocked beer + blind-review form | Public (others' reviews unlock after your own) |
| `/wrapped` | Personal year-in-review story + shareable PNG poster | Authenticated tasters |
| `/admin` | Admin panel for managing beers and inviting participants | Users with `role = admin` |
| `/_/` (port `8090`) | PocketBase Superuser UI (database, SMTP, backups, logs) | PocketBase Superuser |

---

## Local White-Labeling & Theming

Brand name, tagline, and theme colors are read by Vite from the root `.env` file at startup/build time:

```bash
cp .env.example .env
```

Set `BRAND=<folder>` in `.env` (for example `BRAND=egelbier` or your own `brand-assets/<folder>/` with a `brand.json` — including `locale: "nl" | "en"` — and logos) and restart `pnpm --dir frontend dev` to preview your custom brand. See [docs/deployment.md](./deployment.md#brandjson-reference) for the full `brand.json` reference.

---

## Development Commands

| Command | Purpose |
| :--- | :--- |
| `pnpm --dir frontend test` | Run Vitest unit & integration tests |
| `pnpm --dir frontend typecheck` | Run TypeScript type checks (`vue-tsc` + `tsc`) |
| `pnpm --dir frontend lint` | Run ESLint |
| `pnpm --dir frontend format` | Format code with Prettier |
| `pnpm --dir frontend build` | Typecheck + production build (`frontend/dist/`) |
| `pnpm --dir backend test` | Run PocketBase hook & API rule tests (`node:test`) |

> **Note:** The backend integration test (`pocketbase_rules.test.mjs`) uses the local `backend/pocketbase` binary, so make sure you have run `pnpm --dir backend download` first.
