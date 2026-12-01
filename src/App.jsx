import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Earnings from './pages/Earnings'
import Expenses from './pages/Expenses'
import Tax from './pages/Tax'
import Reports from './pages/Reports'

function Shell() {
  const { user, toast } = useApp()
  const [tab, setTab] = useState('dashboard')

  if (!user) return <Login />

  return (
    <div className="min-h-screen bg-slate-950 pb-20 text-slate-100 md:pb-8">
      <Navbar tab={tab} setTab={setTab} />

      <main className="mx-auto max-w-6xl px-4 py-6">
        {tab === 'dashboard' && <Dashboard setTab={setTab} />}
        {tab === 'earnings' && <Earnings />}
        {tab === 'expenses' && <Expenses />}
        {tab === 'tax' && <Tax />}
        {tab === 'reports' && <Reports />}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-6 text-center text-[11px] text-slate-600">
        GigTrack · Built free by Team PaisaWise for Kalvium BuildReal Hackathon · Tax results are estimates, not filing advice.
      </footer>

      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 animate-[fadeIn_.2s_ease]">
          <div
            className={`rounded-xl px-4 py-2.5 text-sm font-medium shadow-2xl ${
              toast.kind === 'ok' ? 'bg-emerald-500 text-slate-900' : 'bg-rose-500 text-white'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}
