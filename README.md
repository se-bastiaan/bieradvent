# 🍺 Bier Adventbox

Een open-source, white-label webapplicatie voor een **24-daagse Bier Adventbox** met handgekozen speciaalbieren.

Gebouwd rondom één compacte Docker-container (PocketBase + Vue 3 SPA): elke dag opent een nieuw deurtje, proevers beoordelen bieren via een **eerlijk blind-review systeem**, en na afloop (of via de simulator) bekijkt elke deelnemer een persoonlijke **Wrapped** met deelbare PNG-poster.

> 📐 Technische architectuur, database-schema, beveiligingsregels en projectstructuur: zie [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## ✨ Functionaliteiten

1. **Bier van Vandaag Front & Center (Mobiel-Eerst)**:
   - Grote, touch-friendly hero-kaart bovenaan de startpagina voor het bier van vandaag met foto, brouwerij, stijl, ABV en proefnotities.
   - Hoog-contrast donker thema (WCAG AAA) voor optimale leesbaarheid op mobiel.
2. **24-Dagen Adventskalender Grid**:
   - Dagen 1 t/m 24 met gesloten/geopende deurtjes, aftelklok en statusbadges.
   - Ongeopende toekomstige bieren worden server-side afgeschermd via PocketBase API-regels en `/api/custom/secret-beers`.
3. **Eerlijk Blind-Review Systeem (Fair-Play Rating)**:
   - Score van **1 tot 10**, smaaktags en proefnotities.
   - **Server-side afgedwongen**: scores en notities van anderen worden pas vrijgegeven nadat de proever zelf een beoordeling heeft ingevuld.
4. **Persoonlijke Wrapped (`/wrapped`)**:
   - 4-delige jaaroverzicht-story met o.a. favoriete bieren, community-vergelijking, **bierzielkleur** op basis van de EBC-schaal (0–120+), bierleeftijd en een deelbare PNG-samenvatting (incl. native mobile share).
5. **Invite-Only Deelnemersbeheer & Admin Paneel (`/admin`)**:
   - Geen openbare registratie; beheerders nodigen proevers uit op naam + e-mail.
   - 100% wachtwoordloos inloggen via eenmalige 6-cijferige OTP-verificatiecodes per e-mail.
   - Bierbeheer met TipTap WYSIWYG-editor, beeld-focuspunt en specificaties (ABV, IBU, EBC, glasadvies, food pairing).
6. **Build-Time White-Labeling & Theming**:
   - Merknaam, tagline en Tailwind/daisyUI-kleuren worden tijdens de build in CSS/HTML/JS meegebakken via environment variables (en hergebruikt door PocketBase voor e-mails).

---

## 🚀 Tech Stack

- **Frontend**: Vue 3 (`<script setup>`), TypeScript, Vite, Pinia, Vue Router
- **Styling & UI**: Tailwind CSS v4 + daisyUI 5 + Heroicons
- **Editor & Visuals**: TipTap WYSIWYG, Canvas Confetti, HTML5 Canvas (Wrapped share PNG)
- **Backend & Database**: PocketBase (standalone Go binary met SQLite, JS hooks & migraties)

---

## 🐳 Zelf Hosten met Docker / Coolify

De Docker-image draait één proces: PocketBase serveert zowel de REST API als de gebouwde Vue-app op dezelfde origin (geen losse frontend-server of CORS nodig).

```bash
# Met de voorgebouwde image (aanbevolen voor productie)
docker compose up -d

# Of eigen lokale white-label build
cp .env.example .env
docker compose -f compose.local.yaml up -d --build
```

Open daarna `http://<server>:7090` (intern luistert PocketBase op poort `8090`). De volume `pocketbase_data` bewaart database, uploads en SMTP-instellingen tussen deploys.

Maak als eerste een PocketBase superuser aan:

```bash
docker compose exec adventbox ./pocketbase superuser upsert admin@example.com 'kies-een-sterk-uniek-wachtwoord'
```

Log in op `http://<server>:7090/_/` om SMTP in te stellen (voor OTP- en welkomstmails), bieren toe te voegen en deelnemers uit te nodigen. Gebruik HTTPS via een reverse proxy (Caddy, Traefik, Coolify of nginx) en maak periodiek back-ups van `pocketbase_data`.

### Gitea Actions & Prebuilt Image

De workflow [.gitea/workflows/build-and-publish.yml](./.gitea/workflows/build-and-publish.yml) draait bij elke push/PR de tests en lintchecks, bouwt de `linux/amd64` Docker-image en pusht deze naar de Gitea Container Registry (`:latest` op `main`, `:sha-<commit>` en semver-tags bij `v*`).

- **Docker Compose deploy**: gebruik `compose.yaml` (`pull_policy: always` trekt bij elke deploy automatisch de nieuwste image). Schakel auto-deploy op git push uit wanneer je de deploy-webhook gebruikt, zodat er pas wordt uitgerold nadat de nieuwe image is gepusht. Is het Gitea-package privé, log dan éénmalig in op de host met `docker login <registry>`.
- **Gitea Actions Secrets (optioneel)**:
  - `REGISTRY_TOKEN` (en eventueel Repository Variable `REGISTRY_USER`): alleen nodig als het standaard `GITHUB_TOKEN` geen `write:package`-rechten heeft.
  - `DEPLOY_WEBHOOK_URL` en `DEPLOY_TOKEN`: triggert automatisch een deploy-webhook zodra een nieuwe image is gepusht.

### White-Label & Kleuren

Zet deze optionele variabelen in **Gitea Actions Repository Variables** (voor de frontend-build in de prebuilt image) én als **runtime environment variables** op je server (voor PocketBase e-mails), of in `.env` bij `compose.local.yaml` (zie [.env.example](./.env.example)):

- **Branding**: `BRAND_NAME` (bijv. `Mijn Bier` → volledige titel `Mijn Bier Adventbox`), `BRAND_TAGLINE`
- **Kleuren (`#RRGGBB`)**: `THEME_PRIMARY`, `THEME_SECONDARY`, `THEME_ACCENT`, `THEME_BASE_100`, `THEME_BASE_200`, `THEME_BASE_300`, `THEME_BASE_CONTENT`

---

## 🛠️ Lokaal Ontwikkelen

### 1. Afhankelijkheden installeren

```bash
pnpm --dir frontend install
pnpm --dir backend install
pnpm --dir backend download
```

### 2. PocketBase starten & optioneel seeden

```bash
cd backend
./pocketbase serve --http=127.0.0.1:8090

# In een tweede terminal (alleen voor lokale ontwikkeling):
pnpm --dir backend seed
```

### 3. Frontend starten

```bash
pnpm --dir frontend dev
```

Open [http://localhost:5173/](http://localhost:5173/).

### 4. Testen & Linten

```bash
pnpm --dir backend test      # PocketBase hook unit tests (node:test)
pnpm --dir frontend test     # Vitest unit & integratietests
pnpm --dir frontend lint     # ESLint
pnpm --dir frontend build    # Typecheck + productiebuild
```

---

## 📄 Licentie

Dit project is gelicenseerd onder de **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)** — zie [LICENSE](./LICENSE) voor de volledige licentietekst.
