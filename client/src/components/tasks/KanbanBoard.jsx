import { useState } from 'react';
import { Calendar, MessageSquare, CheckSquare, Play } from 'lucide-react';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDueDate, getInitials, isDueToday, isOverdue } from '../../lib/formatters';
import { useTimeTracker } from '../../context/TimeTrackerContext';

const COLUMNS = [
  { id: 'To do', dot: 'bg-[var(--muted)]' },
  { id: 'In progress', dot: 'bg-[var(--accent)]' },
  { id: 'Review', dot: 'bg-sky-500' },
  { id: 'Done', dot: 'bg-[var(--green)]' },
];

export function KanbanBoard({ tasks = [], onSelectTask, onStatusChange }) {
  const { startTask } = useTimeTracker();
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDrop = (colId) => {
    if (draggedId) {
      const task = tasks.find((t) => t._id === draggedId);
      if (task && task.status !== colId) {
        onStatusChange(draggedId, colId);
      }
    }
    setDraggedId(null);
    setDragOverCol(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        const isOver = dragOverCol === col.id;

        return (
          <div
            key={col.id}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.id);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={() => handleDrop(col.id)}
            className={`rounded-2xl border p-3.5 transition min-h-[260px] ${
              isOver
                ? 'border-[var(--accent)] bg-[var(--accent)]/5'
                : 'border-[var(--line)] bg-[var(--surface-2)]/60'
            }`}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink)]">
                  {col.id}
                </h3>
              </div>
              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[11px] font-bold text-[var(--muted)] border border-[var(--line)]">
                {colTasks.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {colTasks.map((t) => {
                const doneSub = (t.subtasks || []).filter((s) => s.done).length;
                const totalSub = (t.subtasks || []).length;
                const warnDue = isDueToday(t.dueDate) || isOverdue(t.dueDate, t.status);

                return (
                  <div
                    key={t._id}
                    draggable
                    onDragStart={() => setDraggedId(t._id)}
                    onDragEnd={() => {
                      setDraggedId(null);
                      setDragOverCol(null);
                    }}
                    onClick={() => onSelectTask(t)}
                    className="group cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5 shadow-xs transition hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[var(--muted)]">
                        {t.ticketId}
                      </span>
                      <StatusBadge value={t.priority} />
                    </div>

                    <h4 className="mt-2 text-sm font-bold text-[var(--ink)] leading-snug">
                      {t.title}
                    </h4>

                    {t.project?.name && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: t.project.color || '#7c3aed' }}
                        />
                        <span className="truncate">{t.project.name}</span>
                      </div>
                    )}

                    <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-[var(--line)]">
                      <div className="flex items-center gap-2.5 text-[11px] text-[var(--muted)]">
                        {t.dueDate && (
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              warnDue ? 'text-[var(--red)]' : ''
                            }`}
                          >
                            <Calendar className="h-3 w-3" />
                            {formatDueDate(t.dueDate)}
                          </span>
                        )}
                        {totalSub > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <CheckSquare className="h-3 w-3" />
                            {doneSub}/{totalSub}
                          </span>
                        )}
                        {(t.comments || []).length > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="h-3 w-3" />
                            {t.comments.length}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startTask(t);
                          }}
                          title="Start timer"
                          aria-label="Start timer"
                          className="opacity-0 group-hover:opacity-100 flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition"
                        >
                          <Play className="h-3 w-3" />
                        </button>
                        {t.assignee && (
                          <div
                            title={t.assignee.name}
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                            style={{ backgroundColor: t.assignee.avatarColor || '#7c3aed' }}
                          >
                            {getInitials(t.assignee.name)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
