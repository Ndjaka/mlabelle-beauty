type ReviewFieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'email' | 'text'
}

export function ReviewInput({
  id,
  label,
  value,
  onChange,
  type = 'text',
}: ReviewFieldProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-foreground/65">
        {label}
      </span>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-outline-variant bg-transparent px-3 py-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-secondary"
      />
    </label>
  )
}

type ReviewSelectProps = ReviewFieldProps & {
  children: React.ReactNode
}

export function ReviewSelect({
  id,
  label,
  value,
  onChange,
  children,
}: ReviewSelectProps) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-foreground/65">
        {label}
      </span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-outline-variant bg-transparent px-3 py-3 text-sm text-foreground outline-none focus:ring-1 focus:ring-secondary"
      >
        {children}
      </select>
    </label>
  )
}
