// Number / date formatting helpers

const inrFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function inr(n) {
  return inrFmt.format(Math.round(Number(n) || 0))
}

// Compact Indian format for charts: ₹1.2L, ₹45k
export function shortInr(n) {
  const v = Number(n) || 0
  const abs = Math.abs(v)
  if (abs >= 1e7) return `₹${(v / 1e7).toFixed(1)}Cr`
  if (abs >= 1e5) return `₹${(v / 1e5).toFixed(1)}L`
  if (abs >= 1e3) return `₹${Math.round(v / 1e3)}k`
  return `₹${Math.round(v)}`
}

export function formatDate(d) {
  if (!d) return '—'
  const date = new Date(d)
  if (Number.isNaN(date.getTime())) return String(d)
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function monthKey(d) {
  const date = new Date(d)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function thisMonthLabel() {
  return new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
}

export function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}
