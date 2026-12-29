const STYLES = {
  'On track': 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  'At risk': 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  'On hold': 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  High: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  Medium: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  Low: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  Active: 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30',
  'In progress': 'bg-[var(--accent)]/15 text-[var(--accent)] border-[var(--accent)]/30',
  Review: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
  Done: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  Completed: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  Planning: 'bg-[var(--surface-2)] text-[var(--muted)] border-[var(--line)]',
  'To do': 'bg-[var(--surface-2)] text-[var(--muted)] border-[var(--line)]',
};

export function StatusBadge({ value }) {
  if (!value) return null;
  const cls = STYLES[value] || 'bg-[var(--surface-2)] text-[var(--muted)] border-[var(--line)]';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cls}`}
    >
      {value}
    </span>
  );
}
