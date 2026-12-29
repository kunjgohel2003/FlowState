export function getInitials(name = 'FS') {
  return String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function formatDuration(totalSec = 0) {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = String(Math.floor(s / 3600)).padStart(2, '0');
  const mins = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

export function formatShortDuration(totalSec = 0) {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${s}s`;
}

export function formatDueDate(dateVal) {
  if (!dateVal) return 'No due date';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return 'No due date';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function toIsoDate(dateVal) {
  if (!dateVal) return '';
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function isDueToday(dateVal) {
  if (!dateVal) return false;
  return toIsoDate(dateVal) === toIsoDate(new Date());
}

export function isOverdue(dateVal, status) {
  if (!dateVal || status === 'Done') return false;
  return toIsoDate(dateVal) < toIsoDate(new Date());
}

