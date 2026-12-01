import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { load, save, clearAll } from '../utils/storage'
import { generateSampleEarnings, generateSampleExpenses, DEMO_USER } from '../utils/sampleData'
import { logout as fbLogout } from '../firebase'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => load('user', null))
  const [earnings, setEarnings] = useState(() => load('earnings', []))
  const [expenses, setExpenses] = useState(() => load('expenses', []))
  const [toast, setToast] = useState(null)

  useEffect(() => save('user', user), [user])
  useEffect(() => save('earnings', earnings), [earnings])
  useEffect(() => save('expenses', expenses), [expenses])

  function notify(message, kind = 'ok') {
    setToast({ message, kind })
    window.clearTimeout(notify._t)
    notify._t = window.setTimeout(() => setToast(null), 3200)
  }

  const actions = useMemo(
    () => ({
      startDemo() {
        setEarnings(generateSampleEarnings())
        setExpenses(generateSampleExpenses())
        setUser(DEMO_USER)
        notify('Demo data loaded — explore freely!')
      },
      localLogin(email) {
        const name = (email || '').split('@')[0] || 'Gig worker'
        setUser({ name: name.charAt(0).toUpperCase() + name.slice(1), email, mode: 'local' })
        notify(`Welcome, ${name}!`)
      },
      async signOut() {
        try {
          await fbLogout()
        } catch {
          /* local mode */
        }
        setUser(null)
      },
      addEarning(row) {
        setEarnings((prev) => [row, ...prev])
      },
      importEarnings(rows) {
        setEarnings((prev) => [...rows, ...prev])
      },
      deleteEarning(id) {
        setEarnings((prev) => prev.filter((e) => e.id !== id))
      },
      addExpense(row) {
        setExpenses((prev) => [row, ...prev])
      },
      deleteExpense(id) {
        setExpenses((prev) => prev.filter((e) => e.id !== id))
      },
      resetData() {
        clearAll()
        setEarnings([])
        setExpenses([])
        notify('All data cleared from this browser.')
      },
      reloadDemo() {
        setEarnings(generateSampleEarnings())
        setExpenses(generateSampleExpenses())
        notify('Fresh demo data loaded.')
      },
      notify,
    }),
    []
  )

  const value = {
    user,
    earnings,
    expenses,
    toast,
    ...actions,
    totals: useMemo(() => {
      const gross = earnings.reduce((s, e) => s + Number(e.amount || 0), 0)
      const spent = expenses.reduce((s, e) => s + Number(e.amount || 0), 0)
      return { gross, spent, net: gross - spent }
    }, [earnings, expenses]),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  return useContext(AppContext)
}
