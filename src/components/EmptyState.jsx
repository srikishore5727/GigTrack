export default function EmptyState({ icon = '✨', title, body, action, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-600 bg-slate-800/40 px-6 py-12 text-center">
      <span className="text-4xl">{icon}</span>
      <h3 className="mt-3 font-semibold text-white">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-400">{body}</p>
      {action && (
        <button
          onClick={onAction}
          className="mt-4 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-emerald-400"
        >
          {action}
        </button>
      )}
    </div>
  )
}
