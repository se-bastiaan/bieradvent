# 🍺 Bier Adventbox

Een interactieve, white-label webapplicatie voor een **24-daagse Bier Adventbox**, met handgekozen speciaalbieren.

De applicatie bevat een 24-daagse bier-adventskalender, een beveiligde community reviewmodule met een **eerlijk blind-beoordelingssysteem** (waarbij community-gemiddelden en reviews pas getoond worden nadat een gebruiker zelf een score heeft ingevuld), een **mobiel-eerst design met het bier van vandaag front & center**, en een admin beheerpaneel met **TipTap WYSIWYG-editor** en **invite-only deelnemersbeheer**.

> 📐 Volledig ontwerpdocument met projectarchitectuur, schema's en wijzigingenlog: zie [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 🚀 Technologieën

- **Frontend**: Vue 3 (Composition API met `<script setup>`), TypeScript 7.0.2, Vite, pnpm
- **Styling & UI**: TailwindCSS v4 + DaisyUI (met een sfeervol, hoog-contrast winter/craftbeer thema)
- **Visuals & Icons**: Heroicons (`@heroicons/vue`)
- **WYSIWYG Editor**: TipTap (`@tiptap/vue-3`, `@tiptap/starter-kit`)
- **State Management & Routing**: Pinia + Vue Router
- **Feestelijke Animaties**: Canvas Confetti
- **Backend & Database**: PocketBase (Pocketbase.io) standalone server

---

## 📦 Snelle Start & Uitvoeren

### 1. Repository & Afhankelijkheden
```bash
pnpm --dir frontend install
pnpm --dir backend install
pnpm --dir backend download
```

### 2. PocketBase Backend Starten
```bash
cd backend
./pocketbase serve --http=127.0.0.1:8090
```
- REST API: `http://127.0.0.1:8090/api/`
- PocketBase Beheerpaneel: `http://127.0.0.1:8090/_/`

### 3. Database Seeden (alleen ontwikkeling)
```bash
cd backend
pnpm seed
```

### 4. Frontend Starten
```bash
cd frontend
pnpm dev
```
Open [http://localhost:5173/](http://localhost:5173/) in je browser.

---

## 🐳 Productie met Docker

De Docker-image bevat één proces: PocketBase serveert zowel de API als de gebouwde Vue-app op dezelfde origin. Er is dus geen aparte frontend-host of CORS-configuratie nodig.

```bash
# Productie (prebuilt image uit compose.yaml)
docker compose up -d

# Lokaal bouwen (compose.local.yaml)
docker compose -f compose.local.yaml up -d --build
```

Open daarna `http://<server>:7090` (intern luistert PocketBase op poort `8090`). De named volume `pocketbase_data` bewaart de database, uploads en PocketBase-instellingen tussen deploys. Maak eerst een beheerder aan:

```bash
docker compose exec adventbox ./pocketbase superuser upsert admin@example.com 'kies-een-sterk-uniek-wachtwoord'
```

Log vervolgens in via `http://<server>:7090/_/` om de bieren toe te voegen en deelnemers uit te nodigen. Gebruik HTTPS via een reverse proxy (bijvoorbeeld Caddy, Traefik of nginx) en maak periodieke back-ups van de `pocketbase_data` volume.

### White-label & Kleuren (Environment Variables)

Met `compose.local.yaml` (en Coolify) worden optionele `BRAND_*` en `THEME_*` variabelen (zie `.env.example`) tijdens de build rechtstreeks in de frontend CSS/HTML/JS meegebakken (geen flits of runtime-fetch) en als environment variables aan PocketBase doorgegeven voor de e-mails:

- **Branding**: `BRAND_NAME` (bijv. `Egel Bier` → volledige naam `Egel Bier Adventbox`), `BRAND_TAGLINE`
- **Kleuren (`#RRGGBB`)**: `THEME_PRIMARY`, `THEME_SECONDARY`, `THEME_ACCENT`, `THEME_BASE_100`, `THEME_BASE_200`, `THEME_BASE_300`, `THEME_BASE_CONTENT`

---

## ✨ Belangrijkste Functionaliteiten

1. **Bier van Vandaag Front & Center (100% Mobiel Geoptimaliseerd)**:
   - Direct bovenaan de pagina staat een grote, touch-friendly actiekaart voor het bier van vandaag met flesfoto, brouwerij, ABV en proefnotities.
   - Hoog contrast (heldere witte/crème tekst op diepe warme achtergronden) voor perfecte leesbaarheid op alle mobiele schermen.

2. **24-Dagen Adventskalender Grid**:
   - Dagen 1 t/m 24 met gesloten/open deuren en statusbadges.

3. **Eerlijk Blind-Review Systeem (Fair Play Rating)**:
   - Score van **0 tot 10** met interactieve cijferknoppen, schuifregelaar en smaaktags.
   - **Fair-Play Regel**: Community score en reviews zijn **vergrendeld** totdat de proever zelf een cijfer heeft ingevuld.

4. **Admin Beheerpaneel & Invite-Only Deelnemersbeheer (`/admin`)**:
   - **Bierbeheer & TipTap WYSIWYG Editor**: Volledige controle over de 24 bieren, verhalen en specificaties.
   - **Deelnemers Beheren**: Nieuwe proevers uitnodigen/aanmaken met naam en e-mailadres (wachtwoordloos inloggen via OTP-verificatiecode).

---

## 📄 Licentie

Dit project is gelicenseerd onder de **GNU Affero General Public License v3.0 (AGPL-3.0-or-later)** — zie [LICENSE](./LICENSE) voor details.
