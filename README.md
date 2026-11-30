# GigTrack 💰

### Track earnings, simplify taxes, keep 100% of what you make — for free.

[![Hackathon](https://img.shields.io/badge/Kalvium-BuildReal%20Hackathon-1f3864?style=flat-square&logo=github)](#)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Cost: $0](https://img.shields.io/badge/Cost-%240%20forever-brightgreen?style=flat-square)](#technology-stack)
[![Made in India](https://img.shields.io/badge/Made%20in-India%20%F0%9F%87%AE%20F0%9F%87%B3-orange?style=flat-square)](#)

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

- [x] **Multi-platform CSV import** — one-click upload from Uber, Ola, Swiggy, Zepto, Upwork, Freelancer
- [x] **Earnings dashboard** — daily / weekly / monthly trends + platform-wise breakdown
- [x] **Expense tracker** — manual entry with keyword-based auto-categorisation (fuel, maintenance, phone…)
- [x] **Tax calculator** — old regime vs new regime, computed live with current FY slabs
- [x] **Savings insight** — plain-English tips like *"Switching to the new regime saves ₹2,000 this year"*
- [x] **Exportable reports** — one-click PDF / Excel summary for filing and records
- [x] **Free account** — email signup, data stored locally by default
- [ ] Hindi & regional language UI *(next)*
- [ ] Direct platform API connectors *(next)*

## 🖥️ Live Demo Flow (4 minutes)

| Time | Step | What the judge sees |
| --- | --- | --- |
| 1:00 | Setup | Live URL opens in a mobile browser |
| 0:30 | Sign-up | Quick email login |
| 1:00 | CSV import | Sample Uber CSV dropped → dashboard fills instantly |
| 0:45 | Expense | Fuel expense added → auto-category suggested |
| 0:45 | Tax | Toggle old/new regime → savings number updates live |
| 0:30 | Report | "Export PDF" → file opens |
| 2:00 | Q&A | Zero-cost model, privacy design, roadmap |

## 🛠️ Technology Stack

| Layer | Technology | Cost |
| --- | --- | --- |
| Frontend | React | Free, open source |
| Styling | Tailwind CSS | Free, open source |
| Charts | Chart.js | Free, open source |
| CSV parsing | PapaParse (client-side) | Free, open source |
| Auth | Firebase Authentication | Free tier |
| Database | Cloud Firestore | Free tier |
| Hosting | Firebase Hosting (`*.web.app`) | Free tier |
| Report export | jsPDF + SheetJS | Free, open source |
| Tax logic | Plain JS on published Income-tax slabs — no paid API | ₹0 |
| Version control | GitHub | Free |

**Total cost to build: $0 · Total cost to host: $0 · Total cost to the user: ₹0**

## 🏗️ Project Structure

```
GigTrack/
├── public/                 # static assets
├── src/
│   ├── components/         # UI components (Dashboard, Charts, ExpenseForm…)
│   ├── pages/              # Login, Dashboard, Report
│   ├── utils/
│   │   ├── csvParser.js    # PapaParse + platform-specific mapping
│   │   ├── taxEngine.js    # old vs new regime calculation
│   │   └── categories.js   # keyword → expense category
│   └── firebase.js         # auth + firestore config
├── docs/
│   └── GigTrack_Problem_Statement_and_Proposed_Solution.pdf
└── README.md
```

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ and a free [Firebase](https://console.firebase.google.com) project.

```bash
git clone https://github.com/srikishore5727/GigTrack.git
cd GigTrack
npm install
```

Create `.env.local` with your Firebase keys:

```env
REACT_APP_FIREBASE_API_KEY=your_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
```

```bash
npm start          # http://localhost:3000
npm run build      # production bundle
firebase deploy    # live on *.web.app (free)
```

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
