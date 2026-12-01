export default function StatCard({ label, value, sub, tone = 'default', icon }) {
  const tones = {
    default: 'from-slate-700/70 to-slate-800/70 border-slate-600/50',
    green: 'from-emerald-600/30 to-emerald-800/30 border-emerald-500/40',
    blue: 'from-sky-600/30 to-sky-800/30 border-sky-500/40',
    amber: 'from-amber-600/30 to-amber-800/30 border-amber-500/40',
    violet: 'from-violet-600/30 to-violet-800/30 border-violet-500/40',
  }
  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-4 ${tones[tone]}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  )
}
