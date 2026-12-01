// Keyword-based expense auto-categorisation

export const EXPENSE_CATEGORIES = [
  'Fuel',
  'Maintenance',
  'Phone & Internet',
  'Insurance',
  'Tolls & Parking',
  'Equipment & Gear',
  'Food on the Road',
  'Loan EMI',
  'Other',
]

const RULES = [
  { cat: 'Fuel', kw: ['fuel', 'petrol', 'diesel', 'cng', 'petrol pump', 'gas', 'refuel'] },
  { cat: 'Maintenance', kw: ['repair', 'service', 'maintenance', 'tyre', 'tire', 'oil change', 'brake', 'spare part', 'puncture', 'battery'] },
  { cat: 'Phone & Internet', kw: ['phone', 'recharge', 'mobile', 'internet', 'data', 'broadband', 'jio', 'airtel', 'vi ', 'sim'] },
  { cat: 'Insurance', kw: ['insurance', 'premium', 'policy', 'covered'] },
  { cat: 'Tolls & Parking', kw: ['toll', 'parking', 'fastag', 'fast tag', 'park'] },
  { cat: 'Equipment & Gear', kw: ['helmet', 'bag', 'gear', 'mount', 'charger', 'equipment', 'backpack', 'jacket', 'uniform'] },
  { cat: 'Food on the Road', kw: ['food', 'lunch', 'dinner', 'breakfast', 'chai', 'tea', 'coffee', 'meal', 'eat'] },
  { cat: 'Loan EMI', kw: ['emi', 'loan', 'installment', 'instalment', 'bike loan', 'car loan'] },
  { cat: 'Other', kw: [] },
]

/** Suggest a category from free text (description of the expense) */
export function suggestCategory(text = '') {
  const t = String(text).toLowerCase()
  for (const rule of RULES) {
    if (rule.kw.some((k) => t.includes(k))) return rule.cat
  }
  return 'Other'
}
