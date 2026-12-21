# 📐 Architectuur — Bier Adventbox

Dit document beschrijft de technische opzet, beveiligingsregels, datamodellen en white-label theming van **Bier Adventbox**.

---

## Overzicht

Bier Adventbox is een single-container webapplicatie:

- **Productie**: een multi-stage [Dockerfile](./Dockerfile) bouwt de Vue 3 SPA met Vite en kopieert `dist/` naar `/pb/pb_public`. PocketBase serveert zowel de API (`/api/*`) als de frontend op dezelfde origin.
- **Database & Auth**: PocketBase (SQLite) met migraties in `backend/pb_migrations/` en server-side JavaScript hooks in `backend/pb_hooks/`.
- **White-labeling**: `BRAND_*` en `THEME_*` worden tijdens de frontend-build ingebakken in CSS, `index.html` en de JS-bundle (geen runtime fetch of theme-flash) en door PocketBase uit environment variables gelezen voor e-mails.

---

## Tech Stack

| Onderdeel | Technologie | Rol |
| :--- | :--- | :--- |
| **Frontend** | Vue 3 (`<script setup>`), TypeScript, Vite | SPA, reactieve UI |
| **Styling & UI** | Tailwind CSS v4 + daisyUI 5 + Heroicons | Semantische tokens, hoog-contrast donker thema |
| **State & Routing** | Pinia + Vue Router | Auth, bieren, reviews, auth/admin route guards |
| **Rich Text** | TipTap (`@tiptap/vue-3`, `@tiptap/starter-kit`) | Brouwverhalen in het adminpaneel |
| **Visuals** | Canvas Confetti, HTML5 Canvas | Review-confetti en Wrapped PNG-poster |
| **Backend** | PocketBase v0.43.1 (`pb_hooks/` + `pb_migrations/`) | REST API, OTP-auth, blind-rating regels, e-mails |
| **Testing** | Vitest + Vue Test Utils + `node:test` | Frontend unit/integratietests & backend hook-tests |

---

## Beveiliging & Fair-Play Ontwerp

1. **Invite-only & wachtwoordloze OTP-login**:
   - Openbare registratie is uitgeschakeld; alleen admins mogen nieuwe `users`-records aanmaken (`createRule`).
   - Gebruikers loggen in met een eenmalige 6-cijferige code per e-mail (`auth_emails.pb.js`) en ontvangen een welkomstmail bij uitnodiging (`account_created.pb.js`).
2. **Server-side afgedwongen blind ratings**:
   - API-regels op `reviews` verhinderen dat niet-admins reviews van anderen opvragen voor een bier zolang ze zelf nog geen review voor dat bier hebben ingediend.
   - Voor de voorvertoning ("wie heeft al geproefd?") serveert `reviews.pb.js` een geauthenticeerde route `GET /api/custom/beer-reviewers/{beerId}` die uitsluitend `id`, `user`, `userName` en `userAvatar` teruggeeft (nooit scores of notities).
   - `reviews.pb.js` overschrijft `userName` en `userAvatar` server-side vanuit het ingelogde account om spoofing te voorkomen.
3. **Afgeschermde toekomstige deurtjes**:
   - De `beers`-collectie schermt toekomstige bieren af via `unlock_date`.
   - `GET /api/custom/secret-beers` (`beers.pb.js`) levert uitsluitend gededupliceerde december-`unlock_date` stubs zodat de kalender gesloten deurtjes kan tonen zonder bierdata te lekken.
4. **XSS-bescherming**:
   - TipTap HTML-beschrijvingen worden voor weergave gesanitized met DOMPurify.
   - E-mailtemplates escapen alle dynamische waarden (`escapeHtml` in `email_layout.js`).

---

## Build-Time White-Labeling & Theming

De configuratie gebruikt dezelfde environment variables voor frontend en backend (zie [.env.example](./.env.example)):

- **Frontend (`frontend/vite.config.ts` + `frontend/src/services/brand.ts`)**:
  - `resolveBrandConfig()` leest `BRAND_NAME` (default `Bier` → volledige naam `Bier Adventbox`), `BRAND_TAGLINE` en `THEME_*` (gevalideerd als `#RRGGBB`).
  - Een Vite-plugin injecteert de `:root` CSS-variabelen rechtstreeks in `src/style.css` (inclusief afgeleide Tailwind v4 `--color-amber-200..950` schaal via `color-mix(in oklch, ...)` wanneer `THEME_PRIMARY` afwijkt van standaard amber), past `index.html` aan (`<title>`, `theme-color`, OG-tags) en definieert `__BRAND_CONFIG__` statisch.
- **Backend (`backend/pb_hooks/brand_config.js` + `email_layout.js`)**:
  - Leest dezelfde `BRAND_*` en `THEME_*` variabelen via `$os.getenv(...)` voor OTP- en welkomstmails; de [Dockerfile](./Dockerfile) bakt deze build-args direct als `ENV` in de eindimage zodat runtime-configuratie niet nodig is.

---

## Projectstructuur

```text
bieradvent/
├── .gitea/workflows/
│   └── build-and-publish.yml       # Gitea Actions CI, Docker build/push & deploy webhook
├── Dockerfile                      # Multi-stage build (Vite + PocketBase)
├── compose.yaml                    # Productie met prebuilt image
├── compose.local.yaml              # Lokale build met white-label build args
├── .env.example                    # Voorbeeldconfiguratie voor BRAND_* en THEME_*
├── LICENSE                         # GNU AGPL-3.0-or-later
├── README.md
├── ARCHITECTURE.md
│
├── backend/
│   ├── pb_hooks/
│   │   ├── account_created.pb.js   # Welkomstmail bij aanmaken deelnemer
│   │   ├── auth_emails.pb.js       # Opgemaakte OTP-inlogmail
│   │   ├── beers.pb.js             # GET /api/custom/secret-beers
│   │   ├── brand_config.js         # Env-config voor e-mail branding & kleuren
│   │   ├── email_layout.js         # Gedeelde HTML e-mail layout + escaping
│   │   └── reviews.pb.js           # GET /api/custom/beer-reviewers/{beerId} + anti-spoofing
│   ├── pb_migrations/              # PocketBase schema- & API-regel migraties
│   ├── test/
│   │   └── pb_hooks.test.mjs       # Unit tests voor PocketBase hooks (node:test)
│   ├── package.json
│   └── seed.ts                     # Dev-only seed script (24 bieren + demo-accounts)
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts              # Build-time brand & theme plugin
    ├── vitest.config.ts
    └── src/
        ├── App.vue
        ├── main.ts
        ├── style.css               # Tailwind v4 + daisyUI 5 basis-thema
        ├── router/index.ts         # Routes + auth/admin guards + dynamische titels
        ├── stores/                 # Pinia stores (auth, beers, reviews)
        ├── services/               # pocketbase, brand, auth, dates, ebcColor, wrapped*
        ├── components/
        │   ├── wrapped/            # Wrapped viewer + 4 hoofdstuk-slides + animaties
        │   └── *.vue               # Navbar, TodayBeerHero, AdventGrid, ReviewForm, etc.
        ├── views/                  # Home, BeerDetail, Login, Wrapped, Admin*
        └── test/                   # Vitest unit- & integratietests
```

---

## PocketBase Datamodel

### `beers`
| Veld | Type | Beschrijving |
| :--- | :--- | :--- |
| `unlock_date` | Date | Ontgrendelmoment in december (unieke dag) |
| `name` | Text | Naam van het bier |
| `brewery` | Text | Brouwerij |
| `style` | Text | Bierstijl (bijv. Imperial Stout, Tripel, NEIPA) |
| `abv` | Number | Alcoholpercentage |
| `ibu` | Number | Bitterheidswaarde |
| `ebc` | Number | Kleurwaarde (0–120+, gebruikt voor EBC-visualisatie & bierzielkleur) |
| `serving_temp` | Text | Schenktemperatuur |
| `food_pairing` | Text | Bijpassend gerecht |
| `tasting_notes` | Text | Korte smaaknotities |
| `description` | Editor | Volledig brouwverhaal (HTML via TipTap) |
| `image` | File | Foto van fles of glas (met thumbnails) |
| `image_focus_x` / `image_focus_y` | Number | Optioneel focuspunt (0–100) voor uitsnede |

### `reviews`
| Veld | Type | Beschrijving |
| :--- | :--- | :--- |
| `beer` | Relation → `beers` | Gekoppeld bier |
| `user` | Relation → `users` | Proever |
| `userName` / `userAvatar` | Text | Server-side gesynchroniseerde profielsnapshot |
| `score` | Number | Score `0.0–10.0` |
| `comment` | Text | Proefnotities |
| `taste_aroma` | Text | Kommagescheiden smaaktags |

### `users`
| Veld | Type | Beschrijving |
| :--- | :--- | :--- |
| `name` | Text | Naam van de proever |
| `email` | Email | E-mailadres (voor OTP-login) |
| `role` | Select (`admin` / `user`) | Beheerdersrol |

---

## Lokale Ontwikkeling & Seed Data

`pnpm --dir backend seed` vult een lokale PocketBase-instantie met 24 voorbeeldbieren en demo-accounts (alleen bedoeld voor lokale ontwikkeling; wachtwoord en URL zijn overschrijfbaar via `PB_URL`, `SUPERUSER_EMAIL`, `SUPERUSER_PASS`):

| Rol | E-mail |
| :--- | :--- |
| **Superuser** | `admin@example.com` |
| **Admin** | `bierista@example.com` |
| **Proevers** | `proever@example.com`, `emma@example.com` |
