export function Skeleton({ className = 'h-24 w-full' }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-[var(--surface-2)] ${className}`}
      aria-hidden="true"
    />
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
      {Icon && (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="text-sm font-bold text-[var(--ink)]">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-xs text-[var(--muted)]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
