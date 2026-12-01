import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { emailLogin, emailSignup, firebaseEnabled } from '../firebase'

export default function Login() {
  const { startDemo, localLogin, notify } = useApp()
  const [mode, setMode] = useState('signin') // signin | signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!email.includes('@') || password.length < 6) {
      setError('Enter a valid email and a password of at least 6 characters.')
      return
    }
    setBusy(true)
    try {
      if (firebaseEnabled) {
        const u = mode === 'signin' ? await emailLogin(email, password) : await emailSignup(email, password)
        localLogin(u.email)
      } else {
        // No Firebase keys configured — continue locally, data stays in this browser
        localLogin(email)
        notify('Running in local mode — your data stays in this browser.')
      }
    } catch (err) {
      setError(err.message.replace('Firebase: ', ''))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left: pitch */}
        <div className="flex flex-col justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950 px-8 py-14 lg:px-16">
          <div className="flex items-center gap-2 text-2xl font-extrabold">
            <span>💰</span>
            Gig<span className="text-emerald-400">Track</span>
          </div>
          <p className="mt-2 text-sm font-medium uppercase tracking-widest text-emerald-400">
            For India's gig workers
          </p>
          <h1 className="mt-6 text-3xl font-bold leading-tight lg:text-4xl">
            Track earnings, simplify taxes,
            <br />
            keep <span className="text-emerald-400">100%</span> of what you make — for free.
          </h1>
          <p className="mt-4 max-w-md text-slate-400">
            One dashboard for Uber, Ola, Swiggy, Zepto and every other platform you work on.
            No spreadsheets. No paid tools. No hidden cost.
          </p>

          <div className="mt-8 grid max-w-md grid-cols-3 gap-3 text-center">
            {[
              ['15M+', 'gig workers'],
              ['₹0', 'forever cost'],
              ['4 min', 'to file-ready'],
            ].map(([big, small]) => (
              <div key={small} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-xl font-bold text-emerald-400">{big}</p>
                <p className="text-xs text-slate-400">{small}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: auth card */}
        <div className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm">
            <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
              <div className="mb-5 flex gap-2">
                {['signin', 'signup'].map((m) => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setError('') }}
                    className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${
                      mode === m ? 'bg-emerald-500 text-slate-900' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {m === 'signin' ? 'Sign in' : 'Create account'}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-lg border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500"
                  />
                </div>

                {error && <p className="text-xs text-rose-400">{error}</p>}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-emerald-400 disabled:opacity-60"
                >
                  {busy ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create free account'}
                </button>
              </form>

              <div className="my-4 flex items-center gap-3 text-xs text-slate-500">
                <div className="h-px flex-1 bg-white/10" /> OR <div className="h-px flex-1 bg-white/10" />
              </div>

              <button
                onClick={startDemo}
                className="w-full rounded-lg border border-emerald-500/50 bg-emerald-500/10 py-2.5 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
              >
                🚀 Explore with demo data
              </button>

              <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-500">
                {firebaseEnabled
                  ? 'Secured by Firebase Auth. '
                  : 'Running in local mode (no server). '}
                Income data stays in your browser — we never see it.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
