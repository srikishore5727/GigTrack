import { useMemo, useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import EmptyState from '../components/EmptyState'
import { inr, formatDate, todayISO, uid } from '../utils/format'
import { parseEarningsCSV, buildSampleCSV } from '../utils/csvParser'
import { googleClientId, requestGmailToken, syncGmailEarnings, gmailErrorMessage } from '../utils/gmail'

const PLATFORMS = ['Uber', 'Ola', 'Swiggy', 'Zomato', 'Zepto', 'Blinkit', 'Rapido', 'Upwork', 'Freelancer', 'Other']

export default function Earnings() {
  const { earnings, addEarning, importEarnings, deleteEarning, reloadDemo, notify } = useApp()
  const [platform, setPlatform] = useState('Uber')
  const [dragOver, setDragOver] = useState(false)
  const [feedback, setFeedback] = useState(null) // {type:'ok'|'err', msg}
  const [query, setQuery] = useState('')
  const [manual, setManual] = useState({ date: todayISO(), amount: '', description: '' })
  const [gmailToken, setGmailToken] = useState(null)
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState(null) // {type:'ok'|'err', msg}
  const fileRef = useRef(null)

  // ── Gmail auto-sync: connect once → platform earning emails auto-import ──
  async function handleGmailSync() {
    setSyncing(true)
    setSyncMsg(null)
    try {
      const token = gmailToken || (await requestGmailToken())
      if (!gmailToken) setGmailToken(token)
      const seenKey = 'gigtrack_gmail_seen'
      const seenIds = JSON.parse(localStorage.getItem(seenKey) || '[]')
      const { rows, seenIds: newSeen, scanned } = await syncGmailEarnings({ token, seenIds })
      localStorage.setItem(seenKey, JSON.stringify(newSeen.slice(-200)))
      if (rows.length) {
        importEarnings(rows)
        setSyncMsg({
          type: 'ok',
          msg: `🔁 Auto-imported ${rows.length} earning email(s) from your inbox (scanned ${scanned}). Sync again anytime — new reports are picked up automatically.`,
        })
        notify(`Gmail sync: ${rows.length} new earning(s) imported.`)
      } else {
        setSyncMsg({
          type: 'ok',
          msg: `Inbox scanned (${scanned} matching emails) — no new earning reports yet. New Swiggy/Uber/Zomato payout emails will be imported on your next sync.`,
        })
      }
    } catch (err) {
      setSyncMsg({ type: 'err', msg: gmailErrorMessage(err.message) })
    } finally {
      setSyncing(false)
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const sorted = [...earnings].sort((a, b) => String(b.date).localeCompare(String(a.date)))
    if (!q) return sorted
    return sorted.filter(
      (e) =>
        String(e.platform).toLowerCase().includes(q) ||
        String(e.description).toLowerCase().includes(q) ||
        String(e.amount).includes(q)
    )
  }, [earnings, query])

  const total = filtered.reduce((s, e) => s + Number(e.amount), 0)

  function handleFile(file) {
    if (!file) return
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setFeedback({ type: 'err', msg: 'Please choose a .csv file.' })
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const { rows, error } = parseEarningsCSV(reader.result, platform)
      if (rows.length) {
        importEarnings(rows)
        setFeedback({
          type: 'ok',
          msg: `Imported ${rows.length} earning(s) from ${file.name}${error ? ` — ${error}` : ''}`,
        })
      } else {
        setFeedback({ type: 'err', msg: error || 'No rows found in this file.' })
      }
    }
    reader.readAsText(file)
  }

  function importSample() {
    const { rows } = parseEarningsCSV(buildSampleCSV(platform), platform)
    importEarnings(rows)
    setFeedback({ type: 'ok', msg: `Imported ${rows.length} sample ${platform} earnings — demo-ready!` })
    notify('Sample earnings imported.')
  }

  function downloadSample() {
    const blob = new Blob([buildSampleCSV(platform)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${platform}_earnings_sample.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify('Sample CSV downloaded — edit it and re-upload!')
  }

  function addManual(e) {
    e.preventDefault()
    const amount = Number(manual.amount)
    if (!amount || amount <= 0) {
      setFeedback({ type: 'err', msg: 'Enter a valid amount.' })
      return
    }
    addEarning({
      id: uid(),
      date: manual.date || todayISO(),
      platform,
      description: manual.description || `${platform} earnings`,
      amount,
      source: 'manual',
    })
    setManual({ date: todayISO(), amount: '', description: '' })
    setFeedback({ type: 'ok', msg: 'Earning added.' })
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Earnings</h1>
        <p className="text-sm text-slate-400">Import platform CSVs or add income manually — everything lands in one place.</p>
      </div>

      {/* ⭐ Auto-sync card — the automatic pipeline (hero) */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-slate-900 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-[240px] flex-1">
            <div className="flex items-center gap-2">
              <span className="text-lg">🔁</span>
              <h2 className="text-sm font-bold text-white">Auto-sync your apps — zero manual entry</h2>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-400">
                {googleClientId ? 'Live' : 'Setup needed'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Swiggy, Uber, Zomato, Blinkit and Zepto already <b className="text-slate-300">email you earning reports</b>.
              Connect Gmail <b className="text-slate-300">once</b> — GigTrack scans your inbox, parses every payout
              email and fills this dashboard <b className="text-slate-300">automatically</b>. Read-only access; nothing
              is uploaded anywhere.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {['Swiggy', 'Uber', 'Zomato', 'Blinkit', 'Zepto', 'Ola', 'Rapido'].map((p) => (
                <span key={p} className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-400">{p}</span>
              ))}
            </div>
          </div>
          <button
            onClick={handleGmailSync}
            disabled={syncing}
            className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {syncing ? '⏳ Scanning inbox…' : gmailToken ? '🔁 Sync now' : ' connect Gmail — auto-import'}
          </button>
        </div>
        {syncMsg && (
          <p className={`mt-3 rounded-lg px-3 py-2 text-xs ${syncMsg.type === 'ok' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'}`}>
            {syncMsg.msg}
          </p>
        )}
      </div>

      {/* Import card */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <label className="text-sm font-semibold text-slate-300">Platform:</label>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          >
            {PLATFORMS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <button
            onClick={importSample}
            className="rounded-lg bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/25"
          >
            ⚡ One-click sample import
          </button>
          <button
            onClick={downloadSample}
            className="rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/10"
          >
            ⬇ Sample CSV format
          </button>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
          onClick={() => fileRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition ${
            dragOver ? 'border-emerald-400 bg-emerald-500/10' : 'border-slate-600 bg-slate-800/50 hover:border-emerald-500/60'
          }`}
        >
          <span className="text-3xl">📄</span>
          <p className="mt-2 text-sm font-medium text-white">
            Drag & drop your earnings CSV here — or click to browse
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Works with Uber, Ola, Swiggy, Zepto, Zomato, Upwork exports
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>

        {feedback && (
          <p className={`mt-3 text-sm ${feedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {feedback.type === 'ok' ? '✅ ' : '⚠️ '}
            {feedback.msg}
          </p>
        )}
      </div>

      {/* Manual add */}
      <form onSubmit={addManual} className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <h2 className="mb-3 text-sm font-semibold text-slate-300">Add earning manually</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            type="date"
            value={manual.date}
            onChange={(e) => setManual({ ...manual, date: e.target.value })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
          />
          <input
            type="number"
            min="1"
            placeholder="Amount ₹"
            value={manual.amount}
            onChange={(e) => setManual({ ...manual, amount: e.target.value })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
          />
          <input
            placeholder="Description (optional)"
            value={manual.description}
            onChange={(e) => setManual({ ...manual, description: e.target.value })}
            className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
          />
          <button className="rounded-lg bg-sky-500 py-2 text-sm font-semibold text-slate-900 transition hover:bg-sky-400">
            + Add
          </button>
        </div>
      </form>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-300">
            All earnings ({filtered.length}) · <span className="text-emerald-400">{inr(total)}</span>
          </h2>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search platform, description…"
            className="w-56 rounded-lg border border-white/10 bg-slate-800 px-3 py-1.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon="💸"
            title="No earnings yet"
            body="Import a CSV above, add income manually, or load demo data from the Dashboard."
            action="📊 Load demo data"
            onAction={reloadDemo}
          />
        ) : (
          <div className="-mx-4 overflow-x-auto px-4">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Platform</th>
                  <th className="py-2 pr-3">Description</th>
                  <th className="py-2 pr-3 text-right">Amount</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 100).map((e) => (
                  <tr key={e.id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-2.5 pr-3 text-slate-400">{formatDate(e.date)}</td>
                    <td className="py-2.5 pr-3">
                      <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-xs font-medium text-sky-400">
                        {e.platform}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-300">{e.description}</td>
                    <td className="py-2.5 pr-3 text-right font-semibold text-emerald-400">{inr(e.amount)}</td>
                    <td className="py-2.5 text-right">
                      <button
                        onClick={() => deleteEarning(e.id)}
                        title="Delete"
                        className="rounded p-1 text-slate-500 transition hover:bg-rose-500/20 hover:text-rose-400"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 100 && (
              <p className="mt-2 text-xs text-slate-500">Showing first 100 of {filtered.length} rows — refine your search to see more.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
