// Demo data so the dashboard always looks alive during the hackathon demo.

import { uid, todayISO } from './format'

const PLATFORMS = [
  { name: 'Swiggy', min: 600, max: 1500 },
  { name: 'Uber', min: 700, max: 1800 },
  { name: 'Zepto', min: 400, max: 1100 },
]

const EXPENSE_SEED = [
  { description: 'Petrol fill-up at HP pump', category: 'Fuel', amount: 1200 },
  { description: 'Bike service — chain & brake', category: 'Maintenance', amount: 850 },
  { description: 'Jio prepaid recharge', category: 'Phone & Internet', amount: 299 },
  { description: 'FASTag toll — ORR plaza', category: 'Tolls & Parking', amount: 140 },
  { description: 'Two-wheeler insurance premium', category: 'Insurance', amount: 2100 },
  { description: 'Delivery bag replacement', category: 'Equipment & Gear', amount: 699 },
  { description: 'Chai & dosa during shift', category: 'Food on the Road', amount: 180 },
  { description: 'Bike loan EMI', category: 'Loan EMI', amount: 3400 },
]

/** ~60 days of believable multi-platform earnings */
export function generateSampleEarnings(days = 60) {
  const rows = []
  const today = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const dow = d.getDay()
    // slightly busier on weekends
    const active = dow === 0 || dow === 6 ? 2 : Math.random() > 0.12 ? 2 : 1
    const chosen = [...PLATFORMS].sort(() => Math.random() - 0.5).slice(0, active)
    for (const p of chosen) {
      const amount = Math.round(p.min + Math.random() * (p.max - p.min))
      rows.push({
        id: uid(),
        date: iso,
        platform: p.name,
        description: `${p.name} earnings`,
        amount,
        source: 'demo',
      })
    }
  }
  return rows
}

export function generateSampleExpenses() {
  const today = new Date()
  return EXPENSE_SEED.map((e) => {
    const d = new Date(today)
    d.setDate(today.getDate() - Math.floor(Math.random() * 45))
    return {
      id: uid(),
      date: d.toISOString().slice(0, 10),
      description: e.description,
      category: e.category,
      amount: e.amount,
    }
  })
}

export const DEMO_USER = { name: 'Demo Rider', email: 'demo@gigtrack.app', mode: 'demo' }
export const TODAY = todayISO()
