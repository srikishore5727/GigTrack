# GigTrack 💰

### Track earnings, simplify taxes, keep 100% of what you make — for free.

[![Hackathon](https://img.shields.io/badge/Kalvium-BuildReal%20Hackathon-1f3864?style=flat-square&logo=github)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Cost: $0](https://img.shields.io/badge/Cost-%240%20forever-brightgreen?style=flat-square)](#technology-stack)
[![Made in India](https://img.shields.io/badge/Made%20in-India-orange?style=flat-square)](#)

**GigTrack** is a free, mobile-first web dashboard for India's 15 million+ gig workers. It pulls earnings from every platform you work on into one screen, logs your business expenses, and tells you exactly how much tax you owe — under both the old and new regimes — in under two minutes.

> **One-line problem statement:** India's gig workers earn across 4+ apps but have no free, simple tool to track income, claim deductions, and know their actual tax — so they lose money every year.

---

## 📌 The Problem

A delivery rider in Bengaluru earns from Swiggy, Zepto and Uber in the same month. Nobody shows him the total.

| Reality today | Consequence |
| --- | --- |
| Income split across 4+ apps, no single view | No idea what he actually earned |
| Doesn't know fuel, phone & repairs are deductible | Overpays tax or files wrong |
| Paid finance tools cost ₹500–₹2,000/month | Unaffordable on ₹15k–₹40k monthly income |
| Free alternative = manual spreadsheets | Error-prone, abandoned within weeks |

**15M+ workers. Zero affordable tools. That's the gap GigTrack fills.**

## 💡 The Solution

Upload a CSV → see your dashboard → log expenses → get your tax number → download a filing-ready report.

```
┌────────────┐   ┌──────────────┐   ┌────────────┐   ┌──────────┐   ┌──────────┐
│  Sign up   │ → │ Upload CSV   │ → │ Dashboard  │ → │ Expenses │ → │  Tax &   │
│ (Firebase) │   │ (any platform)│  │  (charts)  │   │  (auto)  │   │  Report  │
└────────────┘   └──────────────┘   └────────────┘   └──────────┘   └──────────┘
```

No bank access. No ads. No server-side profiling. Your data stays in your browser.

## ✨ Features (MVP)

- [x] **Gmail auto-sync** — connect once; platform earning emails (Swiggy, Uber, Zomato, Blinkit, Zepto…) are parsed and imported automatically — zero manual entry
- [x] **Multi-platform CSV import** — drag & drop fallback from Uber, Ola, Swiggy, Zepto, Upwork, Freelancer + one-click sample data
- [x] **Earnings dashboard** — daily / weekly / monthly trends + platform-wise breakdown
- [x] **Expense tracker** — manual entry with keyword-based auto-categorisation (fuel, maintenance, phone…)
- [x] **Tax calculator** — old regime vs new regime, computed live with FY 2025-26 slabs, 87A rebate, 4% cess, Section 44AD
- [x] **Savings insight** — plain-English tips like *"Switching to the NEW regime saves you ₹19,186 this year"*
- [x] **Exportable reports** — one-click PDF / Excel summary for filing and records
- [x] **Free account** — email signup, data stored locally by default
- [x] **Annual projection** — irregular gig income projected from last-30-day averages
- [ ] Hindi & regional language UI *(next)*
- [ ] Direct platform API connectors *(next)*

## 🖥️ Live Demo Flow (4 minutes)

| Time | Step | What the judge sees |
| --- | --- | --- |
| 0:30 | Setup | Live URL opens in a browser |
| 0:30 | Sign-up | One-click "Explore with demo data" |
| 1:00 | Auto-sync | "Connect Gmail" → earning emails auto-imported into the dashboard |
| 0:30 | CSV import | Sample CSV dropped as fallback → dashboard fills instantly |
| 0:45 | Expense | Fuel expense added → auto-category suggested |
| 0:45 | Tax | Old ₹19,186 vs New ₹0 → savings verdict updates live |
| 0:30 | Report | "Export PDF" → file opens |
| 2:00 | Q&A | Zero-cost model, privacy design, roadmap |

## 🛠️ Technology Stack

| Layer | Technology | Cost |
| --- | --- | --- |
| Frontend | React 18 + Vite 6 | Free, open source |
| Styling | Tailwind CSS v4 | Free, open source |
| Charts | Chart.js | Free, open source |
| CSV parsing | PapaParse (client-side) | Free, open source |
| Auth | Firebase Authentication (optional — runs in local mode without keys) | Free tier |
| Database | Cloud Firestore | Free tier |
| Hosting | Firebase Hosting (`*.web.app`) | Free tier |
| Report export | jsPDF + SheetJS | Free, open source |
| Tax logic | Plain JS on published Income-tax slabs — no paid API | ₹0 |
| Version control | GitHub | Free |

**Total cost to build: $0 · Total cost to host: $0 · Total cost to the user: ₹0**

## 🏗️ Project Structure

```
GigTrack/
├── index.html
├── vite.config.js              # Vite + React + Tailwind v4
├── .env.local.example          # optional Firebase keys (app runs without them)
├── src/
│   ├── main.jsx / App.jsx      # app shell + tab navigation
│   ├── index.css               # Tailwind + dark theme
│   ├── firebase.js             # optional email auth (auto-falls back to local mode)
│   ├── context/AppContext.jsx  # global state, persisted to localStorage
│   ├── components/             # Navbar (desktop + mobile bottom nav), StatCard, EmptyState
│   ├── pages/
│   │   ├── Login.jsx           # hero landing + email login / demo mode
│   │   ├── Dashboard.jsx       # stat cards, insight banner, 3 charts, recent activity
│   │   ├── Earnings.jsx        # CSV import (drag & drop), manual entry, searchable table
│   │   ├── Expenses.jsx        # auto-categorised expense entry + category breakdown
│   │   ├── Tax.jsx             # old vs new regime calculator, 44AD toggle, slab table
│   │   └── Reports.jsx         # PDF/Excel export, data & privacy controls
│   └── utils/
│       ├── gmail.js            # Gmail auto-sync: OAuth + inbox scan + ₹ parsing
│       ├── taxEngine.js        # FY 2025-26 slabs, 87A rebate, 4% cess
│       ├── csvParser.js        # flexible header detection for all major platforms
│       ├── projection.js       # annual projection from last-30-day averages
│       ├── categories.js       # keyword → expense category
│       ├── exporters.js        # jsPDF + SheetJS report generation
│       ├── sampleData.js       # believable demo data generator
│       └── storage.js, format.js
└── docs/
    └── GigTrack_Problem_Statement_and_Proposed_Solution.pdf
```

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ only. Nothing else to install — the app runs with zero configuration.

```bash
git clone https://github.com/srikishore5727/GigTrack.git
cd GigTrack
npm install
npm run dev          # opens http://localhost:5173
```

Open the app, click **"🚀 Explore with demo data"** — a full month of realistic multi-platform earnings loads instantly. That's the entire demo flow.

**Production build:**

```bash
npm run build        # outputs static site to dist/
npx vite preview     # serve the production build locally
```

**Optional — real email login (Firebase):** the app works fully without it (local mode). To enable accounts:

1. Create a free project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication → Email/Password**
3. Copy `.env.local.example` to `.env.local` and fill in your three keys (`VITE_FIREBASE_*`)
4. Restart `npm run dev`

**Optional — Gmail auto-sync ("Connect Gmail" auto-import):** needs a free Google OAuth Client ID (~5 minutes, one-time):

1. Go to [console.cloud.google.com](https://console.cloud.google.com) → create a project (any name, e.g. `gigtrack`)
2. **APIs & Services → Library** → search **Gmail API** → click **Enable**
3. **APIs & Services → OAuth consent screen** → *External* → fill app name + your email → Save (skip scopes, add test users if prompted)
4. **APIs & Services → Credentials → Create Credentials → OAuth client ID** → type **Web application** → under *Authorized JavaScript origins* add your URL (`http://localhost:5173` for dev, plus your deployed URL later) → **Create**
5. Copy the **Client ID** into `.env.local` as `VITE_GOOGLE_CLIENT_ID=...` → restart `npm run dev`

Without this key the app still works fully — the sync button just shows a setup hint and CSV import remains available. Data access is **read-only** (`gmail.readonly`) and parsing happens entirely in the browser.

**Deploy (free):** push `dist/` to Firebase Hosting, Netlify, or Vercel — all static, no server needed.

## 📅 Build Roadmap

| Day | Goal | Deliverables |
| --- | --- | --- |
| **1 — Foundations** | Skeleton & auth | React + Tailwind setup, Firebase login, first deploy |
| **2 — Core** | Import & dashboard | CSV parser, earnings charts, expense tracker, Firestore sync |
| **3 — Tax & Polish** | Calculator & demo | Regime calculator, PDF/Excel export, UI polish, demo rehearsal |

## 📊 Expected Impact

- A full month of multi-platform income understood in **under 2 minutes**
- Missed deductions discovered → **higher take-home pay**
- Old-vs-new regime comparison → **fewer costly filing mistakes**
- **₹0 price** → usable by the lowest-earning worker, not just salaried professionals

## 🔒 Privacy

- Income data stays in **browser localStorage** by default — cloud sync is opt-in
- No bank account linking, no ads, no data selling
- Export or delete your data any time

## 🗺️ Future Scope

1. Hindi / regional language interface
2. Direct (opt-in) API connectors for major gig platforms
3. GST guidance for high-earning freelancers
4. Push reminders for advance-tax deadlines

## 👥 Team

**PaisaWise** — Kalvium BuildReal Hackathon

| | |
| --- | --- |
| Team | PaisaWise |
| Submission | [Problem Statement & Proposed Solution (PDF)](docs/GigTrack_Problem_Statement_and_Proposed_Solution.pdf) |

## 📄 License

Released under the [MIT License](LICENSE). Free forever — just like the product.

---

*Built in 3 days on entirely free-tier infrastructure. If GigTrack saves you even one hour of spreadsheet work, give it a ⭐.*
