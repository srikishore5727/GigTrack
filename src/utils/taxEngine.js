// Indian Income Tax calculator — FY 2025-26 (Assessment Year 2026-27)
// Slabs as per published Income-tax Act rates. This is an ESTIMATE, not filing advice.

export const FY_LABEL = 'FY 2025-26 (AY 2026-27)'

const NEW_REGIME_SLABS = [
  { upTo: 400000, rate: 0 },
  { upTo: 800000, rate: 5 },
  { upTo: 1200000, rate: 10 },
  { upTo: 1600000, rate: 15 },
  { upTo: 2000000, rate: 20 },
  { upTo: 2400000, rate: 25 },
  { upTo: Infinity, rate: 30 },
]

const OLD_REGIME_SLABS = [
  { upTo: 250000, rate: 0 },
  { upTo: 500000, rate: 5 },
  { upTo: 1000000, rate: 20 },
  { upTo: Infinity, rate: 30 },
]

export const CESS_RATE = 4 // Health & Education Cess

/** Progressive slab tax + row-by-row breakdown */
function slabTax(income, slabs) {
  let remaining = income
  let lower = 0
  let total = 0
  const rows = []
  for (const slab of slabs) {
    if (remaining <= 0) break
    const width = slab.upTo - lower
    const taxableHere = Math.min(remaining, width)
    const taxHere = (taxableHere * slab.rate) / 100
    rows.push({
      from: lower,
      to: slab.upTo,
      rate: slab.rate,
      amount: taxableHere,
      tax: taxHere,
    })
    total += taxHere
    remaining -= taxableHere
    lower = slab.upTo
  }
  return { total, rows }
}

function withCess(tax) {
  const cess = (tax * CESS_RATE) / 100
  return { tax, cess, total: tax + cess }
}

/**
 * Compute tax under both regimes for a gig worker's business income.
 *
 * @param {object} input
 * @param {number} input.gross        total platform earnings
 * @param {number} input.expenses     business expenses
 * @param {number} input.oldDeductions eligible deductions for OLD regime only (80C/80D/...)
 * @param {boolean} input.use44AD     apply Section 44AD presumptive scheme (8% of receipts)
 */
export function computeTax({ gross = 0, expenses = 0, oldDeductions = 0, use44AD = false }) {
  const businessIncome = use44AD
    ? Math.round(gross * 0.08)
    : Math.max(0, gross - expenses)

  // ---------- New regime (default) : no deductions allowed ----------
  const newTaxable = Math.max(0, businessIncome)
  const newSlab = slabTax(newTaxable, NEW_REGIME_SLABS)
  // Section 87A rebate: full rebate up to ₹60,000 if taxable income <= ₹12,00,000
  const newRebate = newTaxable <= 1200000 ? Math.min(newSlab.total, 60000) : 0
  const newAfterRebate = Math.max(0, newSlab.total - newRebate)
  const newRegime = { ...withCess(newAfterRebate), taxable: newTaxable, rebate: newRebate, rows: newSlab.rows }

  // ---------- Old regime : deductions allowed ----------
  const oldTaxable = Math.max(0, businessIncome - Math.max(0, oldDeductions))
  const oldSlab = slabTax(oldTaxable, OLD_REGIME_SLABS)
  // Section 87A rebate: up to ₹12,500 if taxable income <= ₹5,00,000
  const oldRebate = oldTaxable <= 500000 ? Math.min(oldSlab.total, 12500) : 0
  const oldAfterRebate = Math.max(0, oldSlab.total - oldRebate)
  const oldRegime = { ...withCess(oldAfterRebate), taxable: oldTaxable, rebate: oldRebate, rows: oldSlab.rows }

  const best = newRegime.total <= oldRegime.total ? 'new' : 'old'
  const saving = Math.abs(newRegime.total - oldRegime.total)
  const takeHome = Math.max(0, businessIncome - (best === 'new' ? newRegime.total : oldRegime.total))

  return {
    fy: FY_LABEL,
    gross,
    expenses,
    businessIncome,
    use44AD,
    old: oldRegime,
    new: newRegime,
    best,
    saving,
    takeHome,
    effectiveRate:
      (best === 'new' ? newRegime.total : oldRegime.total) / (businessIncome || 1) * 100,
  }
}

/** Plain-language insight line */
export function taxInsight(result) {
  if (result.saving < 500) {
    return `Both regimes cost about the same — stay on the ${result.best === 'new' ? 'new' : 'old'} regime and keep filing simple.`
  }
  if (result.best === 'new') {
    return `Switching to the NEW regime saves you about ₹${Math.round(result.saving).toLocaleString('en-IN')} this year.`
  }
  return `The OLD regime is cheaper for you — claim your deductions and save about ₹${Math.round(result.saving).toLocaleString('en-IN')} this year.`
}
