import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { inr, formatDate } from '../utils/format'
import { computeTax, taxInsight, FY_LABEL } from '../utils/taxEngine'
import { projectAnnual } from '../utils/projection'
import { exportPDF, exportExcel } from '../utils/exporters'

export default function Reports() {
  const { earnings, expenses, user, resetData, reloadDemo, notify } = useApp()
  const [confirming, setConfirming] = useState(false)

  const projection = useMemo(() => projectAnnual(earnings, expenses), [earnings, expenses])

  const tax = useMemo(
    () =>
      computeTax({
        gross: projection.annualGross,
        expenses: projection.annualExpenses,
        oldDeductions: 150000,
        use44AD: false,
      }),
    [projection]
  )

  const payload = { earnings, expenses, tax, userName: user?.name }

  function doPdf() {
    exportPDF(payload)
    notify('PDF report downloaded 📄')
  }
  function doExcel() {
    exportExcel(payload)
    notify('Excel workbook downloaded 📊')
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Reports</h1>
        <p className="text-sm text-slate-400">
          Download a filing-ready summary — everything is generated in your browser, no server involved.
        </p>
      </div>

      {/* Preview */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-white">📄 GigTrack Tax & Earnings Summary</h2>
            <p className="text-xs text-slate-500">
              {user?.name} · {FY_LABEL} · generated {formatDate(new Date())}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={doPdf}
              className="rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-400"
            >
              ⬇ Export PDF
            </button>
            <button
              onClick={doExcel}
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-emerald-400"
            >
              ⬇ Export Excel
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Annual earnings (proj.)', inr(tax.gross), 'text-emerald-400'],
            ['Annual expenses (proj.)', inr(tax.expenses), 'text-amber-400'],
            ['Estimated tax / year', inr(tax.best === 'new' ? tax.new.total : tax.old.total), 'text-violet-400'],
            ['Take-home / year', inr(tax.takeHome), 'text-sky-400'],
          ].map(([label, value, color]) => (
            <div key={label} className="rounded-xl border border-white/10 bg-slate-800/60 p-3">
              <p className="text-xs text-slate-500">{label}</p>
              <p className={`mt-1 text-lg font-bold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
          💡 {taxInsight(tax)}
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          The PDF includes: summary, earnings by platform, and expenses by category — exactly what you need
          while filing or sharing with a CA. The Excel file has three sheets (Summary, Earnings, Expenses)
          so you can keep editing.
        </p>
      </div>

      {/* Data & privacy */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-5">
        <h2 className="font-semibold text-white">🔒 Your data</h2>
        <p className="mt-1 text-sm text-slate-400">
          All {earnings.length} earnings and {expenses.length} expense records live only in this browser
          (localStorage). Clearing browser data removes them permanently — so export a report first if you
          need a copy.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            onClick={reloadDemo}
            className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10"
          >
            🔄 Reload demo data
          </button>
          {!confirming ? (
            <button
              onClick={() => setConfirming(true)}
              className="rounded-xl border border-rose-500/40 px-4 py-2 text-sm text-rose-400 transition hover:bg-rose-500/10"
            >
              🗑 Clear all data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-400">Delete everything?</span>
              <button
                onClick={() => { resetData(); setConfirming(false) }}
                className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-bold text-white"
              >
                Yes, clear
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="rounded-xl border border-white/15 px-3 py-2 text-xs text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
