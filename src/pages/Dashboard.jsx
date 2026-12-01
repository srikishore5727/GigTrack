import { useMemo } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Doughnut, Bar } from 'react-chartjs-2'
import { useApp } from '../context/AppContext'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import { inr, shortInr, formatDate, thisMonthLabel } from '../utils/format'
import { computeTax, taxInsight } from '../utils/taxEngine'
import { projectAnnual } from '../utils/projection'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler)

const PALETTE = ['#34d399', '#38bdf8', '#fbbf24', '#a78bfa', '#f472b6', '#fb923c', '#22d3ee', '#f87171']

export default function Dashboard({ setTab }) {
  const { earnings, expenses, totals, user, reloadDemo } = useApp()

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

  const daily = useMemo(() => {
    const map = {}
    const today = new Date()
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      map[d.toISOString().slice(0, 10)] = { in: 0, out: 0 }
    }
    earnings.forEach((e) => { if (map[e.date]) map[e.date].in += Number(e.amount) })
    expenses.forEach((e) => { if (map[e.date]) map[e.date].out += Number(e.amount) })
    const labels = Object.keys(map).map((d) => d.slice(8) + '/' + d.slice(5, 7))
    return {
      labels,
      income: Object.values(map).map((v) => v.in),
      expense: Object.values(map).map((v) => v.out),
    }
  }, [earnings, expenses])

  const byPlatform = useMemo(() => {
    const map = {}
    earnings.forEach((e) => { map[e.platform] = (map[e.platform] || 0) + Number(e.amount) })
    return map
  }, [earnings])

  const byCategory = useMemo(() => {
    const map = {}
    expenses.forEach((e) => { map[e.category] = (map[e.category] || 0) + Number(e.amount) })
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6)
  }, [expenses])

  const recent = useMemo(
    () =>
      [...earnings.map((e) => ({ ...e, kind: 'in' })), ...expenses.map((e) => ({ ...e, kind: 'out' }))]
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, 6),
    [earnings, expenses]
  )

  if (!earnings.length && !expenses.length) {
    return (
      <EmptyState
        icon="🚀"
        title="Let's fill your dashboard"
        body="Import an earnings CSV from any gig platform, or load realistic demo data to see GigTrack in action."
        action="📊 Load demo data"
        onAction={reloadDemo}
      />
    )
  }

  const lineData = {
    labels: daily.labels,
    datasets: [
      {
        label: 'Earned',
        data: daily.income,
        borderColor: '#34d399',
        backgroundColor: 'rgba(52,211,153,0.15)',
        fill: true,
        tension: 0.35,
        pointRadius: 0,
      },
      {
        label: 'Spent',
        data: daily.expense,
        borderColor: '#fb923c',
        backgroundColor: 'rgba(251,146,60,0.10)',
        fill: true,
        tension: 0.35,
        pointRadius: 0,
      },
    ],
  }

  const platformData = {
    labels: Object.keys(byPlatform),
    datasets: [
      {
        data: Object.values(byPlatform),
        backgroundColor: PALETTE,
        borderWidth: 0,
      },
    ],
  }

  const categoryData = {
    labels: byCategory.map(([c]) => c),
    datasets: [
      {
        data: byCategory.map(([, a]) => a),
        backgroundColor: 'rgba(56,189,248,0.75)',
        borderRadius: 6,
      },
    ],
  }

  const chartOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', boxWidth: 12, font: { size: 11 } } },
      tooltip: { callbacks: { label: (c) => ` ${c.dataset.label || c.label}: ${inr(c.parsed.y ?? c.parsed)}` } },
    },
    scales: {
      x: { ticks: { color: '#94a3b8', maxTicksLimit: 8, font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: '#94a3b8', callback: (v) => shortInr(v), font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.12)' } },
    },
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-white">Namaste, {user?.name} 👋</h1>
          <p className="text-sm text-slate-400">Here's your money picture for the last 30 days.</p>
        </div>
        <button
          onClick={() => setTab('earnings')}
          className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400"
        >
          + Import earnings
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Earned (last 30 days)" value={inr(projection.monthlyGross)} sub={`${earnings.length} records total`} tone="green" icon="💸" />
        <StatCard label="Expenses (last 30 days)" value={inr(projection.monthlyExpenses)} sub={`${expenses.length} entries total`} tone="amber" icon="🧾" />
        <StatCard label="Est. tax (per year)" value={inr(tax.best === 'new' ? tax.new.total : tax.old.total)} sub={`${tax.best.toUpperCase()} regime cheaper`} tone="violet" icon="🏛️" />
        <StatCard label="Take-home (per year)" value={inr(tax.takeHome)} sub={`Effective rate ${tax.effectiveRate.toFixed(1)}%`} tone="blue" icon="🏦" />
      </div>

      {/* Insight banner */}
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
        💡 <strong>GigTrack insight:</strong> {taxInsight(tax)}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-slate-300">Last 30 days — earned vs spent</h2>
          <div className="h-56">
            <Line data={lineData} options={chartOpts} />
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-300">Income by platform</h2>
          <div className="h-56">
            <Doughnut
              data={platformData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { color: '#cbd5e1', boxWidth: 10, font: { size: 10 } } },
                  tooltip: { callbacks: { label: (c) => ` ${c.label}: ${inr(c.parsed)}` } },
                },
                cutout: '62%',
              }}
            />
          </div>
        </div>
      </div>

      {byCategory.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
          <h2 className="mb-3 text-sm font-semibold text-slate-300">Expense categories</h2>
          <div className="h-48">
            <Bar
              data={categoryData}
              options={{
                ...chartOpts,
                indexAxis: 'y',
                plugins: { ...chartOpts.plugins, legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#94a3b8', callback: (v) => shortInr(v), font: { size: 10 } }, grid: { color: 'rgba(148,163,184,0.12)' } },
                  y: { ticks: { color: '#cbd5e1', font: { size: 10 } }, grid: { display: false } },
                },
              }}
            />
          </div>
        </div>
      )}

      {/* Recent activity */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300">Recent activity</h2>
          <button onClick={() => setTab('reports')} className="text-xs font-medium text-emerald-400 hover:underline">
            Export all →
          </button>
        </div>
        <ul className="divide-y divide-white/5">
          {recent.map((r) => (
            <li key={r.id} className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                    r.kind === 'in' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}
                >
                  {r.kind === 'in' ? '↓' : '↑'}
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{r.description || r.category}</p>
                  <p className="text-xs text-slate-500">
                    {formatDate(r.date)} · {r.kind === 'in' ? r.platform : r.category}
                  </p>
                </div>
              </div>
              <span className={`text-sm font-semibold ${r.kind === 'in' ? 'text-emerald-400' : 'text-amber-400'}`}>
                {r.kind === 'in' ? '+' : '−'}
                {inr(r.amount)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
