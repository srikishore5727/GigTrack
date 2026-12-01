// Flexible CSV → earnings importer.
// Works with exports from Uber, Ola, Swiggy, Zepto, Zomato, Upwork and similar
// platforms by detecting date / amount / description columns from header names.

import Papa from 'papaparse'
import { uid } from './format'

const DATE_KEYS = ['date', 'day', 'timestamp', 'payment date', 'earning date', 'trip date', 'period']
const AMOUNT_KEYS = [
  'earning', 'amount', 'payment', 'payout', 'net', 'total', 'fare', 'income',
  'credits', 'you earned', 'trip fare', 'total earning', 'net earning', 'you made',
  'adjusted fee', 'fee adjusted', 'gross',
]
const DESC_KEYS = ['description', 'trip', 'order', 'reference', 'detail', 'type', 'service', 'trip id', 'order id', 'narration', 'item']

function findCol(headers, keys) {
  for (const key of keys) {
    const exact = headers.find((h) => h.trim().toLowerCase() === key)
    if (exact) return exact
  }
  for (const key of keys) {
    const partial = headers.find((h) => h.trim().toLowerCase().includes(key))
    if (partial) return partial
  }
  return null
}

function parseAmount(raw) {
  if (raw == null) return NaN
  const cleaned = String(raw).replace(/[₹,\s]/g, '').replace(/[()]/g, (m) => (m === '(' ? '-' : ''))
  const n = parseFloat(cleaned)
  return Number.isFinite(n) ? n : NaN
}

function parseDate(raw) {
  if (raw == null) return null
  const s = String(raw).trim()
  // yyyy-mm-dd (with or without time)
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
  // dd/mm/yyyy or dd-mm-yyyy
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/)
  if (m) {
    let [, d, mo, y] = m
    if (y.length === 2) y = `20${y}`
    return `${y}-${mo.padStart(2, '0')}-${d.padStart(2, '0')}`
  }
  const dt = new Date(s)
  if (!Number.isNaN(dt.getTime())) return dt.toISOString().slice(0, 10)
  return null
}

function detectPlatform(text, fallback) {
  const t = String(text || '').toLowerCase()
  const known = ['uber', 'ola', 'swiggy', 'zepto', 'zomato', 'upwork', 'freelancer', 'rapido', 'blinkit', 'bigbasket', 'meesho', 'jioMart', 'amazon']
  const hit = known.find((p) => t.includes(p.toLowerCase()))
  return hit ? hit.charAt(0).toUpperCase() + hit.slice(1) : fallback || 'Other'
}

/**
 * @returns {{rows: Array, platform: string, error: string|null}}
 */
export function parseEarningsCSV(text, selectedPlatform = '') {
  try {
    const parsed = Papa.parse(String(text).trim(), {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (h) => h.trim(),
    })

    const headers = (parsed.meta.fields || []).filter(Boolean)
    if (!headers.length) return { rows: [], platform: selectedPlatform, error: 'No columns found in this file.' }

    const dateCol = findCol(headers, DATE_KEYS)
    const amountCol = findCol(headers, AMOUNT_KEYS)
    const descCol = findCol(headers, DESC_KEYS)

    if (!amountCol) {
      return {
        rows: [],
        platform: selectedPlatform,
        error: `Could not find an amount column. Columns found: ${headers.join(', ')}. Try our sample CSV format.`,
      }
    }

    const platform = detectPlatform(`${selectedPlatform} ${text.slice(0, 400)}`, selectedPlatform)

    const rows = []
    let skipped = 0
    parsed.data.forEach((rec, idx) => {
      const amount = parseAmount(rec[amountCol])
      if (!Number.isFinite(amount) || amount === 0) {
        skipped += 1
        return
      }
      const date = dateCol ? parseDate(rec[dateCol]) : null
      rows.push({
        id: uid(),
        date: date || new Date().toISOString().slice(0, 10),
        amount: Math.abs(amount),
        platform,
        description: descCol ? String(rec[descCol] || '').slice(0, 80) : `Imported row ${idx + 1}`,
        source: 'csv',
      })
    })

    if (!rows.length) {
      return { rows: [], platform, error: 'The file parsed but no valid earning rows were found.' }
    }
    return { rows, platform, error: skipped ? `${skipped} row(s) skipped (no amount).` : null }
  } catch (e) {
    return { rows: [], platform: selectedPlatform, error: `Could not read file: ${e.message}` }
  }
}

/** Build a downloadable sample CSV (also used by the demo import) */
export function buildSampleCSV(platform = 'Uber') {
  const lines = ['Date,Description,Amount (INR)']
  const today = new Date()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const trips = 3 + Math.floor(Math.random() * 5)
    const amount = 280 + Math.floor(Math.random() * 420)
    lines.push(`${iso},${platform} trips,${(trips * amount).toFixed(2)}`)
    lines.push(`${iso},${platform} surge bonus,${50 + Math.floor(Math.random() * 120)}`)
  }
  return lines.join('\n')
}
