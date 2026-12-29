import { Play } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDueDate, getInitials } from '../../lib/formatters';
import { useTimeTracker } from '../../context/TimeTrackerContext';

export function TaskListView({ tasks = [], onSelectTask, onStatusChange }) {
  const { startTask } = useTimeTracker();

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[var(--line)] text-[var(--muted)]">
            <th className="px-4 py-3 font-semibold">ID</th>
            <th className="px-4 py-3 font-semibold">Title</th>
            <th className="px-4 py-3 font-semibold">Project</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Priority</th>
            <th className="px-4 py-3 font-semibold">Assignee</th>
            <th className="px-4 py-3 font-semibold">Due</th>
            <th className="px-4 py-3 text-right font-semibold">Track</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--line)]">
          {tasks.map((t) => (
            <tr
              key={t._id}
              onClick={() => onSelectTask(t)}
              className="cursor-pointer hover:bg-[var(--surface-2)]/60 transition"
            >
              <td className="px-4 py-3 font-bold text-[var(--muted)]">{t.ticketId}</td>
              <td className="px-4 py-3 font-bold text-[var(--ink)]">{t.title}</td>
              <td className="px-4 py-3 text-[var(--muted)]">{t.project?.name || '—'}</td>
              <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                <select
                  value={t.status}
                  onChange={(e) => onStatusChange(t._id, e.target.value)}
                  className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2 py-1 text-[11px] font-semibold outline-none focus:border-[var(--accent)]"
                >
                  <option value="To do">To do</option>
                  <option value="In progress">In progress</option>
                  <option value="Review">Review</option>
                  <option value="Done">Done</option>
                </select>
              </td>
              <td className="px-4 py-3">
                <StatusBadge value={t.priority} />
              </td>
              <td className="px-4 py-3">
                {t.assignee ? (
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: t.assignee.avatarColor || '#7c3aed' }}
                    >
                      {getInitials(t.assignee.name)}
                    </span>
                    <span className="font-medium">{t.assignee.name}</span>
                  </div>
                ) : (
                  <span className="text-[var(--muted)]">Unassigned</span>
                )}
              </td>
              <td className="px-4 py-3 text-[var(--muted)]">{formatDueDate(t.dueDate)}</td>
              <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => startTask(t)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition"
                >
                  <Play className="h-3 w-3" /> Track
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
