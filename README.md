# ROKR Fortune Quest (EGM01) — Companion Web App

**Live app:** https://hieultp.github.io/fortune-quest-companion/

A mobile-first tabletop companion for **ROKR Fortune Quest (EGM01)** so you keep the physical wooden board, marble wheel, pop-up landmarks, and cards on the table while offloading cash handling and expanding the Q&A trivia deck.

## Features
- **Multi-Phone Digital Bank:** Starts every player at **$2,000**, syncs live across iPhone + Android phones via a **4-letter room code & scannable QR code**, uses atomic Firebase transactions (no lost transfers), and includes **1-tap Undo** + a live transaction log.
- **EGM01 Shortcuts & Card Helpers:** One-tap `Pass GO (+$200)`, `Shop (-$100)`, `Airport (-$150)`, `Prison (-$50)`, plus exact helpers for **`Split`**, **`Dividend`**, **`Big Buyer`**, **`Robin Hood`**, **`Aid the Poor`**, **`Back Tax`**, **`Spin × $10`**, and **Bankruptcy**.
- **Cities, Rent & 50% Live Auction:** All 16 official Title Deeds with automatic `Rent Hike (+$20)` / `Rent Aid (-$20)` adjustments and a live auction board starting at 50% of selling price (`$1` min increments).
- **Expanded Q&A Trivia (116+ Questions):** All **16 official landmark cards** + **100 new fact-checked city/landmark questions** (non-repeating deck, randomized A/B order on expanded cards, auto-pays `+$100` on correct answers) + **Add Custom Questions** right inside the room.
- **Active Event Banner & Pocket Rulebook:** Searchable official EGM01 rules (`49.1EGM01.101`) and all 45 Event / Chance / Item card texts.

---

## Run Locally Right Now (Local / Demo Mode)
No build step or `npm install` needed — serve the folder with any static file server:

```powershell
# Using Python or Node (either works)
npx serve D:\Work\fortune-quest-companion
# or
python -m http.server 8080 --directory D:\Work\fortune-quest-companion
```

Open `http://localhost:3000` (or `8080`). Without Firebase configured, the app runs automatically in **Local Mode** (syncs across browser tabs on the same device so you can test immediately).

---

## Enable Multi-Phone Sync (Free Firebase Spark Plan — ~3 Minutes)
1. Go to [console.firebase.google.com](https://console.firebase.google.com/) → **Create a project** (Analytics not needed).
2. In the left sidebar, open **Build → Realtime Database → Create Database** (pick your nearest region, start in locked mode).
3. In the **Rules** tab of Realtime Database, paste the contents of [`database.rules.json`](./database.rules.json) and click **Publish**.
4. Open **Project Settings (gear icon) → General → Your apps → Add Web App (`</>`)**, copy the `firebaseConfig` object, and paste those values into [`firebase-config.js`](./firebase-config.js).
5. Deploy this static folder anywhere free (**GitHub Pages**, **Cloudflare Pages**, or **Vercel** — zero build command, output directory `.`).

---

## Run Unit Tests
```powershell
node --test tests/engine.test.mjs
```
