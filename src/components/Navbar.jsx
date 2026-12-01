import { useApp } from '../context/AppContext'

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'earnings', label: 'Earnings', icon: '💸' },
  { id: 'expenses', label: 'Expenses', icon: '🧾' },
  { id: 'tax', label: 'Tax', icon: '🏛️' },
  { id: 'reports', label: 'Reports', icon: '📤' },
]

export default function Navbar({ tab, setTab }) {
  const { user, signOut } = useApp()

  return (
    <>
      {/* Top bar (desktop + mobile header) */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">💰</span>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Gig<span className="text-emerald-400">Track</span>
            </span>
          </div>

          {/* Desktop tabs */}
          <nav className="hidden items-center gap-1 md:flex">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  tab === t.id
                    ? 'bg-emerald-500 text-slate-900'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-400 sm:block">👋 {user?.name}</span>
            <button
              onClick={signOut}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/10"
            >
              Exit
            </button>
          </div>
        </div>
      </header>

      {/* Bottom tabs (mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-white/10 bg-slate-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition ${
              tab === t.id ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            <span className="text-lg leading-none">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </>
  )
}
