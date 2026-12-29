const STYLES = {
  // Health
  'On track': 'bg-[var(--green)]/12 text-[var(--green)] border-[var(--green)]/25',
  'At risk': 'bg-[var(--red)]/12 text-[var(--red)] border-[var(--red)]/25',
  'On hold': 'bg-[var(--orange)]/12 text-[var(--orange)] border-[var(--orange)]/25',
  // Priority
  High: 'bg-[var(--red)]/12 text-[var(--red)] border-[var(--red)]/25',
  Medium: 'bg-[var(--orange)]/12 text-[var(--orange)] border-[var(--orange)]/25',
  Low: 'bg-[var(--green)]/12 text-[var(--green)] border-[var(--green)]/25',
  // Status
  Active: 'bg-[var(--accent)]/12 text-[var(--accent)] border-[var(--accent)]/25',
  'In progress': 'bg-[var(--accent)]/12 text-[var(--accent)] border-[var(--accent)]/25',
  Review: 'bg-sky-500/12 text-sky-500 border-sky-500/25',
  Done: 'bg-[var(--green)]/12 text-[var(--green)] border-[var(--green)]/25',
  Completed: 'bg-[var(--green)]/12 text-[var(--green)] border-[var(--green)]/25',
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
