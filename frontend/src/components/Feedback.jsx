export function Loading({ text = 'Loading...' }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center text-slate-500"
      role="status"
      aria-live="polite"
    >
      <span
        className="inline-block h-8 w-8 animate-spin rounded-full border-[3px] border-slate-200 border-t-indigo-600"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">{text}</p>
    </div>
  )
}

export function ErrorBox({ message, onRetry }) {
  return (
    <div
      className="rounded-xl border border-dashed border-red-200 bg-white px-4 py-12 text-center"
      role="alert"
    >
      <h2 className="text-lg font-semibold text-slate-900">Something went wrong</h2>
      <p className="mt-1.5 text-sm text-slate-600">{message}</p>
      {onRetry && (
        <button
          type="button"
          className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          onClick={onRetry}
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {text && <p className="mt-1.5 text-sm text-slate-500">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}