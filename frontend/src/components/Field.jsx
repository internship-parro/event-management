export default function Field({ id, label, error, hint, as: Tag = 'input', ...props }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const isTextarea = Tag === 'textarea'
  const isFile = props.type === 'file'

  const controlClass = [
    'w-full rounded-lg border bg-white text-slate-900 transition focus:outline-none focus:ring-2',
    isTextarea ? 'min-h-28 p-3' : 'h-11 px-3.5',
    isFile
      ? 'h-auto bg-slate-50 p-2 text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-indigo-600 hover:file:bg-indigo-100'
      : 'text-base',
    error
      ? 'border-red-500 bg-red-50/60 focus:border-red-500 focus:ring-red-500/25'
      : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-500/25',
    props.className || '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-800">
        {label}
      </label>
      <Tag
        id={id}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...props}
        className={controlClass}
      />
      {hint && !error && (
        <p className="mt-1.5 text-sm text-slate-500" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="mt-1.5 text-sm font-medium text-red-700" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}