export function StatCard({ label, value, detail, icon: Icon, variant = 'default', onClick }) {
  const isWarn = variant === 'warn';
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-left shadow-xs transition hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[var(--muted)]">{label}</span>
        {Icon && (
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              isWarn
                ? 'bg-[var(--orange)]/15 text-[var(--orange)]'
                : 'bg-[var(--surface-2)] text-[var(--accent)]'
            }`}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--ink)]">{value}</div>
      {detail && <div className="mt-1 text-xs font-medium text-[var(--muted)]">{detail}</div>}
    </button>
  );
}
