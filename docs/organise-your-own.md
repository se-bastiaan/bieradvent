# 🍺 Organise Your Own Beer Advent

A practical, step-by-step guide to running your own craft beer advent calendar for friends and family using this application, from hosting the server and wrapping the bottles to blind reviews and Personal Wrapped.

> 🐳 Need the technical setup commands for Docker, SMTP, and white-labelling? See [docs/deployment.md](./deployment.md).  
> 🗺️ Curious how hidden doors, blind ratings, and OTP login work under the hood? See [docs/application-overview.md](./application-overview.md).

---

## At a Glance

- [ ] **1. Host the application** (Docker + HTTPS + SMTP, plus optional branding and timezone)
- [ ] **2. Buy, wrap & number the beers** (spread styles out and use cap-sized circle stickers)
- [ ] **3. Enter the beers in `/admin`** (match every `unlock_date` to the bottle number)
- [ ] **4. Distribute the packages** (deliver well before Day 1 with chilling instructions)
- [ ] **5. Invite all participants** (automatic welcome emails + passwordless OTP login)
- [ ] **6. Enjoy!** (daily unlocks, blind ratings, and Personal Wrapped)

---

## 1. Host the Application

Before you start wrapping anything, get your instance up and running so you have a place to enter beers and send invitations.

- **What you need:**
  - A small server, VPS (for example, [Hetzner](https://www.hetzner.com/)), or home server running Docker.
  - A public domain with **HTTPS** (via a reverse proxy such as Caddy, Traefik, Nginx, or Coolify).
  - An **SMTP mail server** (for example, [Lettermint](https://lettermint.co/), which has a nice free plan), required so participants can receive invitation emails and 6-digit login codes.
- **Optional white-labelling & timezone:**
  - Set `BRAND=<your-brand>` and add a `brand-assets/<your-brand>/brand.json` file to customise your brand name, tagline, theme colours, logos/mascots, language (`locale`: `nl` or `en` for both the UI and emails), and **`timezone`**.
  - If you want fancy fake or custom branding, you can use a coding agent to create custom SVGs (logos or mascots) for you.
  - `timezone` accepts any IANA timezone name (for example `Europe/Amsterdam`, `Europe/London`, `America/New_York`, or `Asia/Tokyo`) and defaults to `Europe/Amsterdam`. It controls door unlock dates, countdowns, Wrapped statistics, and emails.
  - Because branding and timezone are baked in at build time, rebuild the container whenever you change `brand.json`.

Follow [docs/deployment.md](./deployment.md) for the full Docker Compose setup, [the `brand.json` reference](./deployment.md#brandjson-reference), and [the first-time post-deploy checklist](./deployment.md#first-time-post-deploy-checklist) (creating a PocketBase superuser at `/_/`, setting **Application URL**, configuring SMTP, and creating your first app admin account).

> **Readiness check:** Send a test email from **PocketBase (`/_/` → Settings → Mail settings)** and confirm you can sign in to `/admin` before moving on.

---

## 2. Buy, Wrap & Number the Beers

Now for the fun part: curating and disguising the lineup.

### Plan & buy your lineup

- **Choose your calendar length:** The classic format is 24 beers (1–24 December), though the app adapts dynamically to any number of doors; a shorter run (e.g. 12 days) works just as well, and you can add multi-beer days or surprise bonus beers.
- **Count carefully:** Buy **one of each beer per participant** (plus one for yourself if you plan to taste along!).
- **Spread the styles out:** The calendar is most fun when the beers feel very different from one day to the next, so spread styles out across the month rather than putting similar beers back to back. Always double-check best-before dates when shopping.

### Log each beer in `/admin` as you wrap

Enter each beer directly into the app's `/admin` panel (see [Step 3](#3-enter-the-beers-in-the-admin-panel-admin)) as you assign its day, wrap it, and put the number on it. That way everything stays in one place, and you'll never lose track of which bottle is which once the labels are covered.

### Wrap & number clearly

- **Hide the labels:** Wrap bottles or cans individually in kraft paper, newspaper, tissue paper, or bottle bags/sleeves, or place them inside an opaque divided box or crate.
- **Put the day number on top:** **Printing round/circle stickers that fit on top of a beer cap works really nicely.** Standard crown caps are roughly 26 mm across, so ~20–25 mm circle stickers sit cleanly on top and let participants spot the right day immediately when bottles stand upright in a box or crate (they stick neatly onto cans, too).
- If you include a **second beer** or **secret bonus beer** on the same day, give it a matching number or a clear "Bonus" label so participants know when to open it.

---

## 3. Enter the Beers in the Admin Panel (`/admin`)

Don't forget to enter every beer into the app on the right day before participants start opening doors!

1. Sign in at `/inloggen` with your admin email address (using the 6-digit OTP code sent to your inbox).
2. Open `/admin`, select the **Beer Management** tab, and click **Add new beer** (`/admin/bier/nieuw`).
3. **Match `unlock_date` to the bottle number:** The door number on the calendar is taken from the calendar day of `unlock_date` (for example, `2026-12-05` becomes Door **5**). Each door unlocks automatically at **00:00 in your configured timezone** (defaults to `Europe/Amsterdam`, configurable via `timezone` in `brand.json`).
4. Double-check every entry as you wrap and sticker each bottle so the physical wrapped bottle matches the right day in the app.

### Fields to fill in

- **Required:**
  - **Unlock date** (`unlock_date`)
  - **Brewery**
  - **Beer name**
  - **Beer style**
  - **ABV (%)**
- **Recommended extras:**
  - **Photo** (`PNG`, `JPEG`, `WebP`, or `GIF`, up to 5 MB), using the built-in focal point picker so cards crop cleanly on mobile and desktop. For extra flair, take or find a photo of the bottle or can and use an image agent to generate a polished, stylised image for it.
  - **EBC colour value (`0–120`)**: drives both the colour indicator on the beer page and each participant's **"Beer Soul Colour"** in Personal Wrapped.
  - **IBU** (bitterness) and **serving temperature** (e.g. `8 - 10 °C`).
  - **Short tasting notes** and a fuller **brewery/beer story** in the rich-text editor.

### Built-in surprise & spoiler protection

- **Hidden future doors:** Non-admin participants cannot view beer details (or peek via the API) until each beer's `unlock_date` arrives. Admins can still preview any beer anytime via its live detail link.
- **Multiple beers on one day:** Assign two or more beers to the same `unlock_date`. Locked doors are deduplicated per date before unlock, so nobody knows a double day is coming.
- **Secret bonus beer toggle:** Switch on **Secret bonus beer** to hide the locked door from the calendar entirely until its unlock day arrives.

---

## 4. Distribute the Packages to Friends & Family

Hand-deliver or ship the numbered packages well before Day 1 (for example, in late November) so everyone is ready when the first door opens.

- **Storage & chilling tip:** Remind participants to store the box **cool and upright**, and to move tomorrow's beer into the fridge a few hours ahead (or the night before) so it's ready at the right serving temperature.
- **Shipping safety:** If posting boxes or travelling by car, pack glass bottles snugly with dividers or padding so nothing clinks or breaks.
- **Secret beers:** Clearly mark any secret bonus beers (matching day number or a "bonus" sticker) so they aren't accidentally opened early.

---

## 5. Invite All Participants

> **Prerequisite:** Double-check that **Application URL** and **SMTP** are properly configured in PocketBase (`/_/`) *before* inviting anyone (see [docs/deployment.md#first-time-post-deploy-checklist](./deployment.md#first-time-post-deploy-checklist)). Adding a participant immediately sends their welcome email, and without `Application URL` set, links fall back to `https://example.com`.

1. Open `/admin` and switch to the **Participants** tab.
2. Enter each friend or family member's **name** and **email address**, then click **Add participant**.

What happens next:

- Each invited participant automatically receives a branded **welcome email** containing a direct link to `/inloggen`. Because this is just a regular login link (not a one-time invite token), don't worry if the link doesn't work immediately: participants can always open the URL you share with them and sign in with their invited email address.
- **Invite-only access:** Public signup is disabled, so only invited email addresses can sign in.
- **Passwordless login:** Participants sign in with a one-time **6-digit email OTP code** (valid for 10 minutes; sessions stay signed in for 30 days).

### Practical tips

- **Timing:** Invite participants right around package delivery so they can test logging in before Day 1 and watch the pre-Advent **countdown** on `/`.
- **Co-organisers:** The `/admin` invite form always creates regular tasters (`role = user`). If someone is helping you organise, promote their account by setting `role` to `admin` in PocketBase (`/_/` → **`users`** collection).

---

## 6. Enjoy!

Once the boxes are handed out and everyone is invited, sit back and enjoy the calendar together:

- **Daily reveals:** At **00:00 in your configured timezone**, the new door unlocks automatically and takes centre stage as the **Beer of the Day** on `/`.
- **Blind-review fair play:** Participants open the matching numbered bottle, taste it, and submit a score (`1–10`), flavour tags, and tasting notes. Before submitting, they can see *who* has already tasted today's beer, while everyone else's scores and comments remain hidden server-side until they post their own review.
- **Group chat bonus:** Pair the app with a group chat (WhatsApp, Signal, etc.) to share pour photos, first impressions, and cheers once reviews are unlocked.
- **Personal Wrapped (`/wrapped`):** When all Advent doors have unlocked *and* a participant has reviewed every beer, their 4-part year-in-review story unlocks automatically, highlighting favourite beers, community comparisons, their EBC Beer Soul Colour, and a shareable PNG poster.
- **Organiser housekeeping:** Check participation and review stats anytime in `/admin`, and make sure automated backups are turned on in PocketBase (see [docs/deployment.md#automated-backups-recommended](./deployment.md#automated-backups-recommended)).

Cheers! 🍻
