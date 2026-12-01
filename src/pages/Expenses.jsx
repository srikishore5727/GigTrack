import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import EmptyState from '../components/EmptyState'
import { inr, formatDate, todayISO, uid } from '../utils/format'
import { EXPENSE_CATEGORIES, suggestCategory } from '../utils/categories'

export default function Expenses() {
  const { expenses, addExpense, deleteExpense, reloadDemo } = useApp()
  const [form, setForm] = useState({ date: todayISO(), amount: '', description: '', category: '' })
  const [touched, setTouched] = useState(false)

  // live auto-suggestion while typing
  const suggestion = useMemo(() => suggestCategory(form.description), [form.description])
  const effectiveCategory = form.category || suggestion

  const byCategory = useMemo(() => {
    const map = {}
    expenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + Number(e.amount) })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [expenses])

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0)
  const sorted = useMemo(
    () => [...expenses].sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [expenses]
  )

  function submit(e) {
    e.preventDefault()
    setTouched(true)
    const amount = Number(form.amount)
    if (!amount || amount <= 0) return
    addExpense({
      id: uid(),
      date: form.date || todayISO(),
      amount,
      description: form.description || 'Expense',
      category: effectiveCategory,
    })
    setForm({ date: todayISO(), amount: '', description: '', category: '' })
    setTouched(false)
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Expenses</h1>
        <p className="text-sm text-slate-400">
          Log business costs — GigTrack suggests the category as you type. These reduce your taxable income.
        </p>
      </div>

      {/* Add form */}
      <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
          <input
            type="number"
            min="1"
            placeholder="Amount ₹"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
          />
          <input
            placeholder='What did you spend on? e.g. "Petrol fill-up"'
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value, category: '' })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
          />
          <select
            value={effectiveCategory}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className="rounded-lg bg-amber-500 py-2 text-sm font-semibold text-slate-900 transition hover:bg-amber-400">
            + Add expense
          </button>
        </div>
        {form.description && (
          <p className="mt-2 text-xs text-slate-400">
            💡 Suggested category: <span className="font-semibold text-emerald-400">{suggestion}</span>
            {form.category && form.category !== suggestion && <> (you chose {form.category})</>}
          </p>
        )}
        {touched && !Number(form.amount) && (
          <p className="mt-2 text-xs text-rose-400">Please enter an amount greater than 0.</p>
        )}
      </form>

      {/* Category totals */}
      {byCategory.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-300">Where the money went</h2>
          <div className="space-y-2.5">
            {byCategory.map(([cat, amt]) => {
              const pct = total ? (amt / total) * 100 : 0
              return (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">{cat}</span>
                    <span className="font-medium text-slate-400">{inr(amt)} · {pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* List */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-300">
          All expenses ({expenses.length}) · <span className="text-amber-400">{inr(total)}</span>
        </h2>

        {sorted.length === 0 ? (
          <EmptyState
            icon="🧾"
            title="No expenses recorded"
            body="Add your first expense above — fuel, repairs, phone recharge — and watch your tax estimate drop."
            action="📊 Load demo data"
            onAction={reloadDemo}
          />
        ) : (
          <ul className="divide-y divide-white/5">
            {sorted.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-sm">
                    {e.category === 'Fuel' ? '⛽' : e.category === 'Maintenance' ? '🔧' : e.category === 'Phone & Internet' ? '📱' : e.category === 'Loan EMI' ? '🏍️' : '🧾'}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-white">{e.description}</p>
                    <p className="text-xs text-slate-500">{formatDate(e.date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs text-slate-300">{e.category}</span>
                  <span className="w-24 text-right text-sm font-semibold text-amber-400">−{inr(e.amount)}</span>
                  <button
                    onClick={() => deleteExpense(e.id)}
                    title="Delete"
                    className="rounded p-1 text-slate-500 transition hover:bg-rose-500/20 hover:text-rose-400"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
