# 🗺️ Application Overview

This document provides a visual overview of how **Bier Adventbox** works: from the single-container system architecture and core user flows (OTP login, hidden future doors, and blind ratings) to the data model and build-time white-labeling pipeline.

> 📐 For complete field specifications, directory layout, and technical details: see [ARCHITECTURE.md](../ARCHITECTURE.md).  
> 🚀 Local dev: [docs/getting-started.md](./getting-started.md) • 🐳 Deploy: [docs/deployment.md](./deployment.md)

---

## 1. System Overview

In production, the entire application runs inside a single container. PocketBase serves both the compiled Vue 3 SPA and the REST API, authentication layer, and SQLite database.

```mermaid
flowchart LR
    subgraph Client["Browser (Vue 3 SPA)"]
        Views["Views & Components\n(Home, BeerDetail, Wrapped, Admin)"]
        Stores["Pinia Stores\n(auth, beers, reviews)"]
        SDK["PocketBase JS SDK"]
        Views --> Stores --> SDK
    end

    subgraph Container["Docker Container (PocketBase v0.43.1)"]
        Public["Static SPA\n/pb/pb_public"]
        API["REST API & API Rules\n(beers, reviews, users)"]
        Hooks["JS Hooks (pb_hooks)\nsecret-beers, beer-reviewers,\nanti-spoofing, emails"]
        DB[("SQLite + Uploads\n/pb/pb_data")]

        API <--> Hooks
        API <--> DB
        Hooks <--> DB
    end

    SMTP["SMTP Mail Server"]

    Client -->|"GET / (HTML/JS/CSS)"| Public
    SDK -->|"HTTPS /api/*"| API
    Hooks -->|"OTP & Welcome Emails"| SMTP
```

---

## 2. Core User Flows

### Invitation & Passwordless OTP Login

Public signup and passwords are disabled. Only admins can invite participants; signing in uses a one-time 6-digit code sent via email.

```mermaid
sequenceDiagram
    actor Admin as Admin (/admin)
    actor Taster as Participant
    participant SPA as Vue 3 SPA
    participant PB as PocketBase API & Hooks
    participant Mail as SMTP Server

    Admin->>SPA: Invites participant (name + email)
    SPA->>PB: POST /api/collections/users/records
    PB->>PB: Saves user (createRule: admin only)
    PB->>Mail: account_created.pb.js sends welcome email
    Mail-->>Taster: Welcome email with /inloggen link

    Taster->>SPA: Opens /inloggen and enters email
    SPA->>PB: POST /api/collections/users/request-otp
    PB->>Mail: auth_emails.pb.js sends 6-digit OTP code
    Mail-->>Taster: OTP code (valid 10 min)

    Taster->>SPA: Submits 6-digit code
    SPA->>PB: POST /api/collections/users/auth-with-otp
    PB-->>SPA: Auth token (valid 30 days)
```

### Advent Calendar, Hidden Future Doors & Blind-Review System

Two fair-play invariants are enforced **server-side** in PocketBase so no one can peek via the browser or API:
1. **Hidden future doors**: beers with a future `unlock_date` are blocked by API rules. The frontend fetches `/api/custom/secret-beers` to get only deduplicated `unlock_date` stubs for non-secret locked doors (`secret = false`).
2. **Blind ratings**: reviews from other participants remain hidden until the logged-in user submits their own review for that beer. Before reviewing, `/api/custom/beer-reviewers/{beerId}` returns only who has already tasted the beer (never scores or comments).

```mermaid
sequenceDiagram
    actor Taster as Authenticated Taster
    participant SPA as Vue 3 SPA
    participant PB as PocketBase API & Hooks

    Note over Taster,PB: 1. Loading the Advent Calendar
    Taster->>SPA: Opens home page (/)
    SPA->>PB: GET /api/collections/beers/records
    PB-->>SPA: Unlocked beers only (unlock_date <= today)
    SPA->>PB: GET /api/custom/secret-beers
    PB-->>SPA: December dates for closed doors only (no beer metadata)

    Note over Taster,PB: 2. Viewing an unlocked beer (not yet reviewed)
    Taster->>SPA: Opens /bier/:day
    SPA->>PB: GET /api/custom/beer-reviewers/{beerId}
    PB-->>SPA: Reviewer names only (no scores or notes)
    SPA->>PB: GET /api/collections/reviews/records?filter=beer=...
    PB-->>SPA: Empty / other users' reviews blocked

    Note over Taster,PB: 3. Submitting own review -> unlocks others
    Taster->>SPA: Submits score (1-10), taste tags & comment
    SPA->>PB: POST /api/collections/reviews/records
    PB->>PB: reviews.pb.js enforces userName server-side (anti-spoofing)
    PB-->>SPA: Review saved
    SPA->>PB: GET /api/collections/reviews/records?filter=beer=...
    PB-->>SPA: All reviews for this beer are now visible
```

---

## 3. Data Model & Relations

All application data is stored in three PocketBase collections:

```mermaid
erDiagram
    USERS ||--o{ REVIEWS : "writes"
    BEERS ||--o{ REVIEWS : "receives"

    USERS {
        string id PK
        string name
        string email UK
        string role "admin | user"
    }

    BEERS {
        string id PK
        date unlock_date "Unlock date"
        boolean secret "Hide locked door until unlock"
        string name
        string brewery
        string style
        number abv
        number ibu
        number ebc "Color value (0-120+)"
        string serving_temp
        string food_pairing
        string tasting_notes
        html description "TipTap rich text"
        file image
        number image_focus_x
        number image_focus_y
    }

    REVIEWS {
        string id PK
        string beer FK
        string user FK
        string userName "Server-side snapshot"
        number score "0.0 - 10.0"
        string comment
        string taste_aroma "Comma-separated tags"
    }
```

---

## 4. Build-Time White-Labeling Flow

Brand identity, locale, artwork, and color tokens are configured once in `brand-assets/<BRAND>/brand.json` (selected via `BRAND`) and baked at build time into both the frontend bundle and the backend email templates — with zero runtime fetch or theme flash:

```mermaid
flowchart TD
    Env["BRAND=default | egelbier | custom\nbrand-assets/<BRAND>/brand.json + artwork"]

    Env -->|"Stage 1: Vite build"| Vite["frontend/vite.config.ts\nMerges brand.json + overlays assets"]
    Vite --> CSS["style.css\n:root variables + derived amber-* scale"]
    Vite --> HTML["index.html & site.webmanifest\nlang, title, theme-color, OG tags"]
    Vite --> JS["JS bundle\n__BRAND_CONFIG__ + vue-i18n locale"]
    Vite --> Assets["dist/ public assets\ndefault/ + <BRAND>/ overlay"]

    Env -->|"Stage 2: Dockerfile ENV + brand.json"| PBEnv["Container BRAND env + /pb/brand-assets/"]
    PBEnv --> Hook["backend/pb_hooks/brand_config.js\n+ email_i18n.js"]
    Hook --> Emails["email_layout.js\nLocalized & branded OTP/welcome emails"]
```
