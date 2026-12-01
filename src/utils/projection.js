// Annual projection helpers — tax is yearly, but gig data arrives daily.
// We project annual numbers from the last 30 days so the dashboard and
// tax calculator stay meaningful on any day of the year.

const DAY = 86400000

function last30Sum(rows) {
  const cutoff = new Date(Date.now() - 29 * DAY).toISOString().slice(0, 10)
  return rows.filter((r) => String(r.date) >= cutoff).reduce((s, r) => s + Number(r.amount || 0), 0)
}

/** Fallback: average per month across the whole data span */
function spanAverage(rows) {
  if (!rows.length) return 0
  const times = rows.map((r) => new Date(r.date).getTime()).filter((n) => !Number.isNaN(n))
  if (!times.length) return 0
  const spanDays = Math.max(1, (Math.max(...times) - Math.min(...times)) / DAY)
  const months = Math.max(1, spanDays / 30)
  const total = rows.reduce((s, r) => s + Number(r.amount || 0), 0)
  return total / months
}

export function projectAnnual(earnings = [], expenses = []) {
  let monthlyGross = last30Sum(earnings)
  let monthlyExpenses = last30Sum(expenses)

  if (!monthlyGross && earnings.length) monthlyGross = spanAverage(earnings)
  if (!monthlyExpenses && expenses.length) monthlyExpenses = spanAverage(expenses)

  return {
    monthlyGross,
    monthlyExpenses,
    annualGross: monthlyGross * 12,
    annualExpenses: monthlyExpenses * 12,
  }
}
