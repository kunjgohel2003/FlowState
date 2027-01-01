export function StatCard({ label, value, detail, icon: Icon, variant = 'default', onClick }) {
  const isWarn = variant === 'warn';
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full flex-col items-start rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-left shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]"
    >
      {Icon && (
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-[10px] ${
            isWarn
              ? 'bg-[var(--red)]/10 text-[var(--red)]'
              : 'bg-[var(--surface-2)] text-[var(--ink)]'
          }`}
        >
          <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        </span>
      )}
      <div className="mt-3.5 text-[13px] font-medium text-[var(--muted)]">{label}</div>
      <div className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight text-[var(--ink)]">
        {value}
      </div>
      {detail && (
        <div className="mt-1.5 text-[12px] font-semibold text-[var(--green)]">{detail}</div>
      )}
    </button>
  );
}
