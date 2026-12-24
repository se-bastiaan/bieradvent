# 🐳 Deployment & Operations

This guide covers deploying **Beer Adventbox** in production with Docker Compose, building a custom white-label image, completing first-time PocketBase configuration, and handling backups and upgrades.

> 🎁 Organising a full beer advent calendar with friends & family? See [docs/organise-your-own.md](./organise-your-own.md).  
> 🚀 Want to run the app locally for development first? See [docs/getting-started.md](./getting-started.md).  
> 🗺️ Want to understand how the app works under the hood? See [docs/application-overview.md](./application-overview.md).

---

## Production Architecture

The application runs as **a single compact Docker container** with no separate web server or database container required:

```mermaid
flowchart LR
    User["Browser / Mobile"] -->|"HTTPS (443)"| Proxy["Reverse Proxy\n(Caddy / Traefik / Nginx / Coolify)"]
    Proxy -->|"HTTP (7090 -> 8090)"| PB["Docker Container: adventbox\nPocketBase v0.43.1 (nonroot)"]
    PB -->|"Serves SPA"| Public["/pb/pb_public\n(Built Vue 3 app)"]
    PB -->|"SQLite & Uploads"| Vol[("Docker Volume\npocketbase_data\n/pb/pb_data")]
    PB -->|"OTP & Welcome Emails"| SMTP["SMTP Server"]
```

- **Same-origin**: PocketBase serves both the REST API (`/api/*`) and the built Vue 3 SPA (`/pb/pb_public`) from the same origin — no CORS configuration is needed.
- **Secure defaults**: the container runs as a `nonroot` user, defaults to timezone `Europe/Amsterdam` (configurable in `brand.json`), and includes a built-in healthcheck against `/api/health`.
- **Persistent storage**: all state (SQLite database, uploaded beer photos, SMTP settings, and backups) lives in the `pocketbase_data` Docker volume (`/pb/pb_data`).

---

## Option 1: Deploy with the Prebuilt Image (Recommended)

Use [`compose.yaml`](../compose.yaml) to run the prebuilt container image directly.

### 1. (Optional) Log in to a private container registry

Only needed if your image is hosted in a private registry:

```bash
docker login <registry-host>
```

### 2. Start the container

```bash
docker compose up -d
```

By default, the container is exposed on host port **`7090`** (mapped to container port `8090`). You can override the image, tag, and port via environment variables or a `.env` file alongside `compose.yaml`:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `IMAGE_NAME` | `ghcr.io/sebastiaan/bieradvent` | Container image name |
| `IMAGE_TAG` | `latest` | Image tag (e.g. `latest` or a pinned release) |
| `PORT` | `7090` | Host port forwarded to container port `8090` |

### 3. Update to a newer version

`compose.yaml` sets `pull_policy: always`. To pull and deploy the latest image:

```bash
docker compose pull && docker compose up -d
```

---

## Option 2: Custom White-Label via Fork & GitHub Actions (Recommended for Custom Brands)

Want to host the app with your own brand name, tagline, locale, timezone, and color palette? Because branding and theming are baked in at **build time** (into the compiled CSS, HTML, JavaScript, and the PocketBase container `ENV` for emails), the recommended approach is to **fork this repository and let GitHub Actions build and publish your custom image** to GitHub Container Registry (`ghcr.io`).

That way your server only needs to pull the finished image with [`compose.yaml`](../compose.yaml) — no Node.js/Vite build tools or extra build-time RAM required on your host, and upgrades stay a single `docker compose pull && docker compose up -d`.

> The workflow (`.github/workflows/test-build-deploy.yml`) also works out of the box on **Gitea Actions**, where it publishes to your Gitea instance's container registry instead of `ghcr.io`.

### 1. Fork the repository & add your brand folder

1. Fork this repository on GitHub (if GitHub disables workflows on new forks, open the **Actions** tab in your fork and click **Enable workflows**).
2. Create a new folder under `brand-assets/<your-brand>/` containing your `brand.json` and custom artwork (see [`brand.json` Reference](#brandjson-reference) below), then commit and push it to `main`.

### 2. Configure Actions variables (and optional secrets)

In your fork on GitHub, go to **Settings → Secrets and variables → Actions**:

- **Variables** (tab):
  - `BRAND` = `<your-brand>` — selects `brand-assets/<your-brand>/` during the Docker build (defaults to `default` when unset).
  - `SOURCE_URL` *(optional)* — automatically set by the workflow to your fork's repository URL (`https://github.com/<your-username>/<your-repo>`) for AGPL-3.0 compliance; only override if you host your source elsewhere.
- **Secrets** (tab, optional):
  - `DEPLOY_WEBHOOK_URL` — webhook URL to trigger an automatic redeploy (e.g. Coolify, Dokploy, Portainer) after each successful push.
  - `DEPLOY_TOKEN` — optional bearer token sent in the `Authorization: Bearer <token>` header when calling `DEPLOY_WEBHOOK_URL`.

No registry token is needed on GitHub: the workflow declares `packages: write` and authenticates to `ghcr.io` automatically using `GITHUB_TOKEN`. *(On Gitea, you can optionally set `vars.REGISTRY_USER` and `secrets.REGISTRY_TOKEN` if needed.)*

### 3. Run the workflow & check package visibility

The **Test, Build & Deploy** workflow runs automatically on every push to `main` (and `v*` tags), or you can trigger it manually under **Actions → Test, Build & Deploy → Run workflow**.

Once it succeeds, your branded image is published at:

```text
ghcr.io/<your-username>/<your-repo>:latest
```

*(Repository owner and name are automatically lowercased; the workflow builds `linux/amd64` images.)*

New `ghcr.io` packages are **private by default**. Choose one:
- **Make the package public** under your repository's **Packages → Package settings → Change visibility** (recommended if your brand assets are public), **or**
- **Keep it private** and log in on your server with a GitHub Personal Access Token (`read:packages` scope):
  ```bash
  echo "<github-pat>" | docker login ghcr.io -u <your-username> --password-stdin
  ```

### 4. Deploy your forked image with `compose.yaml`

Create a `.env` file alongside [`compose.yaml`](../compose.yaml) pointing `IMAGE_NAME` at your fork's image:

```bash
IMAGE_NAME=ghcr.io/<your-username>/<your-repo>
IMAGE_TAG=latest
PORT=7090
```

Then start the container:

```bash
docker compose up -d
```

---

## Option 3: Local White-Label Build (`compose.local.yaml`)

Prefer to build the image directly on your server or local machine without a fork or CI — or deploying on a non-`linux/amd64` architecture (such as ARM / Raspberry Pi)? Use [`compose.local.yaml`](../compose.local.yaml):

1. Create your brand folder under `brand-assets/<your-brand>/` (see [`brand.json` Reference](#brandjson-reference) below).
2. Copy `.env.example` to `.env` and set `BRAND=<your-brand>` (and `SOURCE_URL` if you publish a modified fork):
   ```bash
   cp .env.example .env
   # Set BRAND=my-brand in .env
   ```
3. Build and start the container:
   ```bash
   docker compose -f compose.local.yaml up -d --build
   ```

---

## Configuring Your Brand

### `brand.json` Reference

Every field in `brand-assets/<your-brand>/brand.json` is optional — omitted fields inherit from [`brand-assets/default/brand.json`](../brand-assets/default/brand.json):

| Field | Default (`default/brand.json`) | Description |
| :--- | :--- | :--- |
| `name` | `Speciaalbier` | Short brand name (rendered as `<name> Adventbox` unless `advent` is already included) |
| `tagline` | `24 Dagen Handgekozen Biergenot` | Subtitle shown in navbar, `<title>`, `site.webmanifest`, and email footer |
| `bannerSubtitle` | *(optional)* | Override copy for the home banner and HTML meta/OG descriptions (falls back to localized `banner.subtitle`) |
| `locale` | `nl` | Build-time UI (`vue-i18n`) and email language (`nl` or `en`) |
| `timezone` | `Europe/Amsterdam` | Build-time IANA timezone used for door unlock dates, countdowns, Wrapped stats, and emails (e.g. `America/New_York`, `Asia/Tokyo`) |
| `wrapped` | `true` | Enable or disable the personal Wrapped feature (`true` or `false`) |
| `theme.primary` | `#f59e0b` | Primary accent color (`#RRGGBB`); automatically derives the full `amber-*` utility scale |
| `theme.secondary` | `#d97706` | Secondary accent color (`#RRGGBB`) |
| `theme.accent` | `#10b981` | Accent color for status badges (`#RRGGBB`) |
| `theme.base100` | `#1a1511` | Card and surface background color (`#RRGGBB`) |
| `theme.base200` | `#130f0c` | Main page background and browser `theme-color` (`#RRGGBB`) |
| `theme.base300` | `#0a0806` | Darkest background color (`#RRGGBB`) |
| `theme.baseContent` | `#fdfbf7` | Base text color for high contrast (`#RRGGBB`) |

> **Custom logos, icons & mascot artwork:**
> - **Default (`BRAND=default`):** Uses the generic open-source beer mug & glass artwork in `brand-assets/default/` (AGPL-3.0-or-later).
> - **Your own brand (`BRAND=<your-brand>`):** Place replacement files in `brand-assets/<your-brand>/` (e.g. `logo.svg`, `logo.png` for emails, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, and optionally `mascot/{standing,toast,tasting,chilling,thumbs-up,advent-box}.svg`). If you only provide a single `logo.svg` (or `logo.png`), it automatically replaces all mascot slots without needing 6 separate illustrations!
> - **Egel Bier (`BRAND=egelbier`):** Uses `brand-assets/egelbier/` (note: those hedgehog assets are **All Rights Reserved** — see [`brand-assets/egelbier/LICENSE`](../brand-assets/egelbier/LICENSE)).

### Build-time source code URL (AGPL-3.0)

The footer displays an **AGPL-3.0** license modal and direct source code link configured at build time via `SOURCE_URL` (`http://` or `https://`). It defaults to `https://git.wolkk.nl/sebastiaan/bieradvent` when unset; if you build locally from a modified fork, set `SOURCE_URL` in `.env` so users can access your Corresponding Source:

```bash
SOURCE_URL="https://github.com/<your-username>/<your-repo>"
```

When building via GitHub Actions or Gitea Actions (`.github/workflows/test-build-deploy.yml`), `SOURCE_URL` is set automatically to the repository being built unless overridden by `vars.SOURCE_URL`.

---

## First-Time Post-Deploy Checklist

Once the container is running (`docker compose ps` shows status `healthy`), complete these one-time setup steps:

### 1. Create a PocketBase Superuser

```bash
# With compose.yaml:
docker compose exec adventbox ./pocketbase superuser upsert admin@example.com 'choose-a-strong-unique-password'

# Or with compose.local.yaml:
docker compose -f compose.local.yaml exec adventbox ./pocketbase superuser upsert admin@example.com 'choose-a-strong-unique-password'
```

### 2. Put it behind an HTTPS reverse proxy

Always run the container behind an HTTPS reverse proxy (e.g. Caddy, Traefik, Nginx, or Coolify) forwarding public traffic to `http://127.0.0.1:7090` (or directly to container port `8090` on a shared Docker network).

### 3. Configure the Application URL (important!)

Log in to the PocketBase Admin UI at `https://<your-domain>/_/` and go to **Settings → Application**:

- Set **Application URL** to your exact public URL (e.g. `https://advent.yourdomain.com`, without a trailing `/`).

> **Why this matters:** The backend hooks (`account_created.pb.js` and `email_layout.js`) use `Application URL` to generate the `/login` login button and logo URL in welcome and OTP emails. Without it, emails fall back to `https://example.com`.

### 4. Configure SMTP for emails

In `https://<your-domain>/_/`, go to **Settings → Mail settings**:

1. Enable **Use SMTP mail server** and enter your SMTP host, port, username, password, and TLS settings.
2. Under **Settings → Application**, set a valid **Sender name** and **Sender address** matching your SMTP domain.
3. Click **Send test email** to verify delivery.

Without working SMTP, participants cannot receive welcome emails or 6-digit OTP login codes.

### 5. Create your first app admin

There is an intentional distinction between two roles:
- **PocketBase Superuser** (`/_/`): technical administration (SMTP, backups, logs, database).
- **App admin** (`/admin`): a record in the `users` collection with `role = admin` for adding beers and inviting participants.

Create your first app admin:
1. In PocketBase (`/_/`), open the **`users`** collection and click **New record**.
2. Fill in `name` and `email`, set `role` to **`admin`**, and mark `verified` as checked.
3. Save, then sign in at `https://<your-domain>/login` using your email and the OTP code sent to your inbox.

### 6. Add beers & invite participants

Open `https://<your-domain>/admin`:
- Add your beers with `unlock_date` values (future doors stay hidden server-side until their unlock date; toggle **Geheim bonusbier / Secret bonus beer** to hide a locked door completely until it unlocks).
- Invite participants via the user management tab; each new participant automatically receives a branded welcome email with a login link.

---

## Operations, Backups & Upgrades

### Automated Backups (Recommended)

PocketBase includes built-in scheduled backups:
- Go to `https://<your-domain>/_/` → **Settings → Backups**.
- Enable **Enable auto backups** with a cron schedule (e.g. daily at 03:00: `0 3 * * *`) and optionally configure **S3-compatible storage** to store backups off-server.

### Manual Docker Volume Backup

To manually archive the entire `pocketbase_data` volume:

```bash
# Create a .tar.gz backup in the current directory
docker run --rm \
  -v bieradvent_pocketbase_data:/data:ro \
  -v "$PWD":/backup \
  alpine:3.25 tar czf /backup/pb_data-$(date +%F).tar.gz -C /data .
```

*(Check the exact volume name first with `docker volume ls | grep pocketbase_data`.)*

To restore (stop the container first with `docker compose stop adventbox`):

```bash
docker run --rm \
  -v bieradvent_pocketbase_data:/data \
  -v "$PWD":/backup:ro \
  alpine:3.25 sh -c "rm -rf /data/* && tar xzf /backup/pb_data-YYYY-MM-DD.tar.gz -C /data"

docker compose start adventbox
```

### Safe Upgrades

1. Back up `pocketbase_data` first.
2. Pull the new image or rebuild locally:
   - Prebuilt or forked `ghcr.io` image: sync/push your fork (if applicable), wait for GitHub Actions to finish, then run `docker compose pull && docker compose up -d`
   - Local white-label build: `git pull && docker compose -f compose.local.yaml up -d --build`
3. PocketBase automatically runs any new migrations on startup.
4. Verify container health and logs:

```bash
docker compose logs -f --tail=50 adventbox
curl -fsS http://127.0.0.1:7090/api/health
```

---

## Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| Emails contain links to `https://example.com/login` | `Application URL` is not configured in PocketBase | Set your public `https://...` domain under `/_/` → **Settings → Application → Application URL** |
| Participants do not receive OTP or welcome emails | SMTP is not configured or rejected by the mail server | Verify **Settings → Mail settings**, send a test email, and check `docker compose logs adventbox` |
| White-label name or colors did not update after changing `BRAND` or `brand.json` | Branding is baked in at image build time, not runtime | For a fork: verify the `BRAND` repository variable, re-run the **Test, Build & Deploy** workflow, and run `docker compose pull && docker compose up -d`. For local builds: run `docker compose -f compose.local.yaml up -d --build` |
| `denied` when pulling `ghcr.io/<user>/<repo>` | New GHCR packages are private by default | Make the package public in GitHub Package settings, or run `docker login ghcr.io` on the server with a PAT that has `read:packages` |
| `permission denied` when bind-mounting `/pb/pb_data` | The container runs as the `nonroot` user | Prefer the named volume `pocketbase_data`, or grant write permissions to the `nonroot` UID/GID on the host directory |
