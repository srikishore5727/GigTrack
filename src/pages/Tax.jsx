import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import StatCard from '../components/StatCard'
import { inr } from '../utils/format'
import { computeTax, taxInsight, FY_LABEL, CESS_RATE } from '../utils/taxEngine'
import { projectAnnual } from '../utils/projection'

export default function Tax() {
  const { earnings, expenses } = useApp()
  const [oldDeductions, setOldDeductions] = useState(150000) // typical 80C+80D
  const [use44AD, setUse44AD] = useState(false)
  const [override, setOverride] = useState({ gross: null, expenses: null }) // monthly overrides

  const projection = useMemo(() => projectAnnual(earnings, expenses), [earnings, expenses])

  const monthlyGross = override.gross ?? projection.monthlyGross
  const monthlyExpenses = override.expenses ?? projection.monthlyExpenses

  // Tax is annual — project the year from monthly averages (×12)
  const annualGross = Math.round(monthlyGross * 12)
  const annualExpenses = Math.round(monthlyExpenses * 12)

  const tax = useMemo(
    () => computeTax({ gross: annualGross, expenses: annualExpenses, oldDeductions: Number(oldDeductions) || 0, use44AD }),
    [annualGross, annualExpenses, oldDeductions, use44AD]
  )

  const winner = tax.best === 'new' ? tax.new : tax.old
  const loser = tax.best === 'new' ? tax.old : tax.new

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Tax calculator</h1>
        <p className="text-sm text-slate-400">
          {FY_LABEL} · Estimate for gig (business) income — not filing advice.
        </p>
      </div>

      {/* Inputs */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-300">Your numbers (monthly averages)</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-slate-500">Avg. monthly earnings (auto from dashboard)</label>
            <input
              type="number"
              value={Math.round(monthlyGross)}
              onChange={(e) => setOverride({ ...override, gross: e.target.value === '' ? null : Number(e.target.value) })}
              className="w-full rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Avg. monthly expenses</label>
            <input
              type="number"
              value={Math.round(monthlyExpenses)}
              onChange={(e) => setOverride({ ...override, expenses: e.target.value === '' ? null : Number(e.target.value) })}
              className="w-full rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Deductions — OLD regime only (80C/80D…)</label>
            <input
              type="number"
              value={oldDeductions}
              onChange={(e) => setOldDeductions(e.target.value)}
              disabled={use44AD}
              className="w-full rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500 disabled:opacity-40"
            />
          </div>
        </div>

        <p className="mt-3 rounded-lg bg-slate-800/60 px-3 py-2 text-xs text-slate-400">
          📅 Annual projection: <strong className="text-white">{inr(annualGross)}</strong> income −{' '}
          <strong className="text-white">{inr(annualExpenses)}</strong> expenses ={' '}
          <strong className="text-emerald-400">{inr(tax.businessIncome)}</strong> taxable business income
          (monthly average × 12)
        </p>

        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-slate-800/60 p-3">
          <input
            type="checkbox"
            checked={use44AD}
            onChange={(e) => setUse44AD(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-emerald-500"
          />
          <span className="text-sm text-slate-300">
            <strong className="text-white">Use Section 44AD presumptive scheme</strong> — tax on just{' '}
            <strong className="text-emerald-400">8% of digital earnings</strong>, no expense records needed
            (eligible if turnover is under ₹3 crore and most payments come digitally).
          </span>
        </label>
      </div>

      {/* Comparison */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Old */}
        <div
          className={`rounded-2xl border p-5 ${
            tax.best === 'old' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">Old regime</h2>
            {tax.best === 'old' && (
              <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-slate-900">
                RECOMMENDED · saves {inr(tax.saving)}
              </span>
            )}
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{inr(tax.old.total)}</p>
          <p className="text-xs text-slate-400">total tax incl. {CESS_RATE}% cess</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            <li className="flex justify-between"><span>Taxable income</span><span className="font-medium">{inr(tax.old.taxable)}</span></li>
            <li className="flex justify-between"><span>Slab tax</span><span className="font-medium">{inr(tax.old.tax)}</span></li>
            <li className="flex justify-between"><span>87A rebate</span><span className="font-medium">− {inr(tax.old.rebate)}</span></li>
            <li className="flex justify-between"><span>Cess ({CESS_RATE}%)</span><span className="font-medium">{inr(tax.old.cess)}</span></li>
            <li className="flex justify-between border-t border-white/10 pt-2 text-slate-400">
              <span>Deductions allowed</span><span>Yes (80C, 80D, 24b…)</span>
            </li>
          </ul>
        </div>

        {/* New */}
        <div
          className={`rounded-2xl border p-5 ${
            tax.best === 'new' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-slate-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-white">New regime</h2>
            {tax.best === 'new' && (
              <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-slate-900">
                RECOMMENDED · saves {inr(tax.saving)}
              </span>
            )}
          </div>
          <p className="mt-3 text-3xl font-bold text-white">{inr(tax.new.total)}</p>
          <p className="text-xs text-slate-400">total tax incl. {CESS_RATE}% cess</p>
          <ul className="mt-4 space-y-2 text-sm text-slate-300">
            <li className="flex justify-between"><span>Taxable income</span><span className="font-medium">{inr(tax.new.taxable)}</span></li>
            <li className="flex justify-between"><span>Slab tax</span><span className="font-medium">{inr(tax.new.tax)}</span></li>
            <li className="flex justify-between"><span>87A rebate</span><span className="font-medium">− {inr(tax.new.rebate)}</span></li>
            <li className="flex justify-between"><span>Cess ({CESS_RATE}%)</span><span className="font-medium">{inr(tax.new.cess)}</span></li>
            <li className="flex justify-between border-t border-white/10 pt-2 text-slate-400">
              <span>Deductions allowed</span><span>No — lower slab rates</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Insight + stats */}
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
        💡 <strong>Verdict:</strong> {taxInsight(tax)}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Annual taxable income" value={inr(tax.businessIncome)} sub={use44AD ? '8% of receipts (44AD)' : 'Income − expenses'} tone="green" icon="📈" />
        <StatCard label="Best regime" value={tax.best === 'new' ? 'New' : 'Old'} sub={`Saves ${inr(tax.saving)}`} tone="blue" icon="⚖️" />
        <StatCard label="Effective tax rate" value={`${tax.effectiveRate.toFixed(1)}%`} sub="On business income" tone="violet" icon="🎯" />
        <StatCard label="Take-home (per year)" value={inr(tax.takeHome)} sub="After estimated tax" tone="amber" icon="🏦" />
      </div>

      {/* Slab breakdown */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-300">
          Slab breakdown — {tax.best === 'new' ? 'New' : 'Old'} regime (recommended)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Income slab</th>
                <th className="py-2 pr-3">Rate</th>
                <th className="py-2 pr-3 text-right">Taxed amount</th>
                <th className="py-2 text-right">Tax</th>
              </tr>
            </thead>
            <tbody>
              {winner.rows
                .filter((r) => r.amount > 0)
                .map((r, i) => (
                  <tr key={i} className="border-b border-white/5">
                    <td className="py-2 pr-3 text-slate-300">
                      {inr(r.from)} – {r.to === Infinity ? 'above' : inr(r.to)}
                    </td>
                    <td className="py-2 pr-3 text-slate-400">{r.rate}%</td>
                    <td className="py-2 pr-3 text-right text-slate-400">{inr(r.amount)}</td>
                    <td className="py-2 text-right font-medium text-white">{inr(r.tax)}</td>
                  </tr>
                ))}
              <tr className="border-t border-white/10">
                <td colSpan={3} className="py-2.5 pr-3 text-right text-sm font-semibold text-slate-400">
                  + {CESS_RATE}% cess, − 87A rebate
                </td>
                <td className="py-2.5 text-right font-bold text-emerald-400">{inr(winner.total)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Note: the recommended regime is <strong className="text-slate-400">{tax.best}</strong>
          {loser.total >= winner.total && (
            <> — the {tax.best === 'new' ? 'old' : 'new'} regime would cost {inr(loser.total)} (you'd pay {inr(tax.saving)} more)</>
          )}
          . Gig income is taxed as business income; standard salaried deductions do not apply. Always verify with a CA before filing.
        </p>
      </div>
    </div>
  )
}
