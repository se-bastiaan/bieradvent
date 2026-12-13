# 📐 Design & Architectuurdocument — Egel Bier Adventbox

> **Origineel plan**: opgesteld vóór de implementatie.
> **Revisies**: bijgewerkt op basis van beslissingen tijdens de bouwfase, vermeld als *"→ Wijziging"*.

---

## Probleemstelling & Doelstelling

Een interactieve, moderne webapplicatie voor de **Egel Bier Adventbox**, samengesteld door biersommelier & bierista **Chris Jager**. De applicatie bevat:

- Een **24-daagse bier-adventskalender** waarbij elke dag een nieuw ambachtelijk bier onthuld wordt.
- Een **community reviewmodule** met een **eerlijk blind-beoordelingssysteem**: scores en commentaar van anderen zijn pas zichtbaar nadat de gebruiker zelf een beoordeling heeft ingevuld.
- Een **beheerpaneel** voor Chris Jager om biergegevens en brouwverhalen te beheren, en deelnemers te beheren.
- Volledig **invite-only**: geen openbare registratie.

---

## Architectuur & Technologieën

| Onderdeel | Keuze | Toelichting |
| :--- | :--- | :--- |
| **Frontend Framework** | Vue 3 (Composition API, `<script setup>`) | — |
| **Build Tool** | Vite | — |
| **TypeScript** | TypeScript 6/7 (`vue-tsc` + `@typescript/native`) | *→ Wijziging: `typecheck` draait `vue-tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json` voor volledige SFC- en script-typechecking.* |
| **Package Manager** | ~~npm~~ → **pnpm** | *→ Wijziging: gebruiker gaf voorkeur aan pnpm + workspaces.* |
| **Styling & UI** | TailwindCSS v4 + DaisyUI 5 | Geünificeerd `egelbier` thema met warm-donkere moutachtergronden en hoog-contrast amber/goud accenten. |
| **Icon Library** | ~~Lucide Vue~~ → **Heroicons** (`@heroicons/vue`) | *→ Wijziging: gebruiker gaf voorkeur aan Heroicons.* |
| **Rich Text Editor** | TipTap (`@tiptap/vue-3`, `@tiptap/starter-kit`) | Voor bierbeschrijvingen en brouwverhalen. |
| **State Management** | Pinia (Auth, Beers, Reviews, Advent status) | — |
| **Routing** | Vue Router | — |
| **Animaties** | canvas-confetti | Confetti-animatie na het indienen van een review. |
| **Backend & Database** | PocketBase v0.43.1 (standalone binary, JS SDK `^0.29.0`) | REST API + hooks (`pb_hooks/`) + migrations (`pb_migrations/`), lokaal zelfgehost. |
| **Taal** | Volledig **Nederlands (NL)** | Alle UI-teksten, knoppen, verhalen en notificaties in het Nederlands. |

---

## Belangrijkste Functionaliteiten

### 1. 24-Dagen Adventskalender Overzicht

- **Interactief 24-deurs grid** (`AdventGrid.vue` + `AdventDoorCard.vue`): Dagen 1 t/m 24 met feestelijke bier-adventslook.
- **Vergrendelde / Ontgrendelde status**:
  - Dagen in de toekomst zijn vergrendeld met countdown en geheimzinnig design.
  - Dagen van vandaag en het verleden zijn ontgrendeld en leiden naar de detailpagina.
  - **Datum Simulator Toolbar** (`DateSimulatorBar.vue`): Snelknoppen voor testdatums (1 Dec, 5 Dec, 12 Dec, 24 Dec) + vrij te kiezen datum + "Ontgrendel Alles"-toggle.

### 2. Bier van Vandaag — Front & Center *(→ Toegevoegd)*

*→ Wijziging: gebruiker vroeg om een mobiel-geoptimaliseerde prominente weergave van het bier van vandaag.*

- `TodayBeerHero.vue`: direct bovenaan de startpagina staat een grote, touch-vriendelijke actiekaart voor het bier van de huidige adventdag.
- 1 grote aanraakknop met duidelijke statusindicator (al beoordeeld / nog niet geproefd).
- Toont brouwerij, bierstijl, ABV en Chris Jager's proefcitaat.

### 3. Bier Detailpagina & Chris Jager's Brouwverhalen

- Volledige bierprofielinformatie:
  - Biernaam, Brouwerij, Bierstijl (Quadrupel, Winter IPA, Imperial Stout, Tripel, etc.)
  - Specificaties: ABV %, IBU, EBC, Schenktemperatuur, Glasadvies, Food Pairing
  - Rijke beschrijving / brouwverhaal van bierista Chris Jager via TipTap WYSIWYG
  - Afbeelding (URL)
- Vergrendeld scherm als de dag nog niet aangebroken is, met countdown en testknop.

### 4. Eerlijk Review- & Beoordelingssysteem (Blind Rating)

- **Score 0–10** met interactieve knoppen, schuifregelaar en sterweergave (DaisyUI `rating`).
- **Optionele smaaknotities** en keuze uit smaaktags (Kruidig, Moutig, Hoppig, Fruitig, etc.).
- **Fair-Play Regel**:
  - Zolang de gebruiker *nog geen* score heeft ingevuld, blijft het community-gemiddelde en de lijst met reviews verborgen.
  - Zodra de review is ingediend, ontgrendelt direct alles + confetti-animatie 🎉.
  - Gebruikers kunnen hun eigen review achteraf bewerken of verwijderen.

### 5. Admin Beheerportaal & Invite-Only Deelnemersbeheer *(→ Uitgebreid)*

*→ Wijziging: openbare registratie volledig verwijderd. Deelname uitsluitend op uitnodiging via het beheerpaneel.*

- **Geen openbare registratie**: de `/inloggen` pagina heeft geen registratieknop.
- **PocketBase `createRule`**: uitsluitend admins mogen nieuwe `users`-records aanmaken.
- **Deelnemersbeheer in Admin** (`AdminDashboardView.vue`, tab "Deelnemers & Uitnodigingen"):
  - Nieuwe proevers aanmaken met naam en e-mailadres (wachtwoordloos inloggen via eenmalige OTP-code per e-mail).
  - Overzicht van alle proevers en hun ingeleverde reviews.
  - Proevers verwijderen.
- **Bierbeheer & TipTap WYSIWYG Editor** (`AdminBeerEditView.vue`): volledige controle over alle 24 bieren.
- **Live statistieken**: totaal reviews, gemiddelde box-score, per-bier overzicht.

### 6. Hoog-Contrast & Mobiel-Eerst Design *(→ Toegevoegd)*

*→ Wijziging: gebruiker vroeg uitdrukkelijk om 100% mobielvriendelijk en hoge leesbaarheid.*

- Geünificeerd `egelbier` DaisyUI-thema met:
  - Diepe, warme moutachtergronden (`#0a0806`, `#130f0c`, `#1a1511`)
  - Hoofd tekstkleur `#fdfbf7` (crème/wit): **contrastverhouding 16:1** (WCAG AAA)
  - Secundaire tekst `#d1d5db` (grijs-200): **9.5:1 contrast**
  - Amber/goud accenten (`#fbbf24`, `#f59e0b`) voor interactieve elementen
- Grote touch-targets (min. 48px hoogte voor knoppen)
- DaisyUI componenten volledig benut: `navbar`, `card`, `stats`, `chat`, `rating`, `table`, `tabs`, `join`, `badge`, `progress`, `alert`

---

## Projectstructuur (Zoals Gebouwd)

```
egel-bier-adventbox/
├── .gitignore
├── .npmrc
├── README.md
├── package.json                    # pnpm workspaces root
│
├── backend/
│   ├── pocketbase                  # PocketBase binary (darwin arm64 v0.25.9) [gitignored]
│   ├── pb_data/                    # SQLite database [gitignored]
│   ├── pb_migrations/              # Automatisch gegenereerde migraties
│   │   ├── 1787077280_created_beers.js
│   │   ├── 1787077280_created_reviews.js
│   │   └── 1787077280_updated_users.js
│   ├── package.json
│   └── seed.ts                     # 24 bieren, demo accounts & voorbeeldreviews
│
└── frontend/
    ├── index.html                  # data-theme="egelbier"
    ├── package.json
    ├── tsconfig.app.json           # TypeScript 7.0.2 (geen verouderde opties)
    ├── vite.config.ts
    └── src/
        ├── main.ts
        ├── App.vue
        ├── style.css               # egelbier thema + DaisyUI plugin
        ├── router/
        │   └── index.ts            # Auth guards, invite-only redirect
        ├── stores/
        │   ├── auth.ts             # PocketBase auth + deelnemersbeheer
        │   ├── beers.ts            # Bierdata + datumsimulatie
        │   └── reviews.ts          # Reviews + blind rating logica
        ├── services/
        │   ├── pocketbase.ts       # PocketBase client + helpers
        ├── components/
        │   ├── Navbar.vue          # DaisyUI navbar + dropdown + avatar
        │   ├── DateSimulatorBar.vue # Test toolbar (DaisyUI alert + join)
        │   ├── TodayBeerHero.vue   # Bier van vandaag front & center
        │   ├── AdventGrid.vue      # 24-deurs grid met filters/zoeken
        │   ├── AdventDoorCard.vue  # DaisyUI card per deur
        │   ├── BeerSpecsBadge.vue  # DaisyUI stats (ABV, IBU, EBC...)
        │   ├── BlindReviewPrompt.vue # Fair-play vergrendelingsprompt
        │   ├── ReviewForm.vue      # DaisyUI form + tags + confetti
        │   ├── RatingSelector.vue  # DaisyUI rating + range + join
        │   ├── CommunityScoreCard.vue # DaisyUI stats + progress bars
        │   ├── ReviewList.vue      # DaisyUI chat bubbles
        │   └── WysiwygEditor.vue   # TipTap rich text editor
        └── views/
            ├── HomeView.vue        # TodayBeerHero + AdventGrid
            ├── BeerDetailView.vue  # Volledig bierprofiel + reviews
            ├── LoginView.vue       # Invite-only inlogpagina (geen registratie)
            ├── AdminDashboardView.vue # DaisyUI tabs: bieren + deelnemers
            └── AdminBeerEditView.vue  # TipTap editor + bierspecificaties
```

---

## PocketBase Collections Schema

### `beers`
| Veld | Type | Beschrijving |
| :--- | :--- | :--- |
| `unlock_date` | Date | Ontgrendelmoment (bijv. `2026-12-01`, unieke index) |
| `name` | Text | Naam van het bier |
| `brewery` | Text | Naam van de brouwerij |
| `style` | Text | Bierstijl (bijv. Imperial Stout) |
| `abv` | Number | Alcoholpercentage |
| `ibu` | Number | Bitterheidswaarde |
| `ebc` | Number | Kleurwaarde |
| `serving_temp` | Text | Schenktemperatuur (bijv. "8–10 °C") |
| `food_pairing` | Text | Bijpassend gerecht / spijzen |
| `tasting_notes` | Text | Korte smaaknotities |
| `description` | Editor | Volledig brouwverhaal (HTML via TipTap) |
| `image` | File | Foto van fles of glas (met 600x0 / 0x600 thumbs) |

### `reviews`
| Veld | Type | Beschrijving |
| :--- | :--- | :--- |
| `beer` | Relation → beers | Gekoppeld bier |
| `user` | Relation → users | Ingelogde proever |
| `userName` | Text | Naam snapshot |
| `score` | Number | Score 0.0–10.0 |
| `comment` | Text | Proefnotities / toelichting |
| `taste_aroma` | Text | Kommagescheiden smaaktags |

### `users`
| Veld | Type | Beschrijving |
| :--- | :--- | :--- |
| `name` | Text | Naam van de proever |
| `email` | Email | E-mailadres |
| `role` | Select (`admin` / `user`) | Beheerdersrol |

> **`createRule`**: uitsluitend admins mogen nieuwe `users`-records aanmaken (invite-only).

---

## Demo Accounts (Seed Data)

| Rol | Naam | E-mail | Wachtwoord |
| :--- | :--- | :--- | :--- |
| **Superuser** | — | `admin@egelbier.nl` | `AdventEgel2026!` |
| **Admin / Bierista** | Chris Jager | `chris@egelbier.nl` | `AdventEgel2026!` |
| **Proever** | Tom Proever | `proever@egelbier.nl` | `AdventEgel2026!` |
| **Proever** | Emma Smaakmaker | `emma@egelbier.nl` | `AdventEgel2026!` |

---

## Verificatieplan

### Geautomatiseerd (Vitest Unit- & Integratietesten)
`pnpm test` voert de volledige Vitest test suite uit in < 1 seconde:
1. ✅ **Services**: `authService` (OTP request, verify, refresh, participant management), `dates`, `ebcColor`, `pocketbase`, `wrapped`
2. ✅ **Stores**: `useAuthStore` (login flows, session state), `useBeersStore` (ontgrendeling op datum, simulatie), `useReviewsStore` (blind review fair-play regel, score distributie)
3. ✅ **Componenten & Views**: `LoginView` (2-staps OTP), `AdventDoorCard` (vergrendeld/ontgrendeld, vandaag badge), `BlindReviewPrompt`, `TodayBeerHero`
4. ✅ **End-to-End User Journey**: `adventFlow.test.ts` (OTP login → kalender ontgrendeling op datum → blind beoordelen → directe onthulling van scores & stats)

### Build
```bash
# TypeScript 7 type check
pnpm --filter frontend tsc --noEmit

# Vite productie-bundle
pnpm --filter frontend build
```

### Handmatige Browsertests
1. Open adventkalender, verifieer vergrendelde en ontgrendelde deuren
2. Simuleer datum met de `DateSimulatorBar`
3. Inloggen als proever → bevestig dat community score **verborgen** is
4. Review indienen → bevestig confetti + community scores **zichtbaar**
5. Inloggen als Chris Jager → bier bewerken via TipTap WYSIWYG
6. Mobiel: controleer "Bier van Vandaag" hero en aanraakbaarheid

---

## Wijzigingenlog (t.o.v. Origineel Plan)

| # | Wijziging | Reden |
| :--- | :--- | :--- |
| 1 | TypeScript 7.0.2 (was 6.x) | Gebruiker: "volgens Microsoft is TS 7.0.2 stabiel" |
| 2 | pnpm i.p.v. npm | Gebruiker voorkeur |
| 3 | Heroicons i.p.v. Lucide Vue | Gebruiker: "Heroicons please" |
| 4 | Geen openbare registratie; invite-only via admin | Gebruiker: "registratie should not be possible" |
| 5 | `TodayBeerHero.vue` toegevoegd | Gebruiker: "current day should be front and center for easy opening" |
| 6 | Unified `egelbier` DaisyUI thema | Gebruiker: "choices of colours should take readability into account" |
| 7 | `vue-tsc` vervangen door `tsc --noEmit` | `vue-tsc 3.x` heeft bekende bug met TS 7 subpath exports |
| 8 | `RegisterView.vue` verwijderd | Geen openbare registratie |
| 9 | DaisyUI componenten consequent gebruikt | Gebruiker: "I don't see any usage of DaisyUI at all" |
| 10 | 100% Wachtwoordloze OTP Login & Branded E-mails | Wachtwoord-authenticatie volledig verwijderd ten gunste van PocketBase OTP met 6-cijferige verificatiecodes, responsieve feestelijke e-mails in warme mout/amber tinten, en eenvoudige 30-dagen sessies via PocketBase authToken.duration met background refresh. |
