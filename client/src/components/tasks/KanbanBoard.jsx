import { useState } from 'react';
import {
  CheckSquare,
  Clock,
  Folder,
  MessageSquare,
  MoreVertical,
  Paperclip,
  Play,
  Plus,
} from 'lucide-react';
import { formatDueDate, getInitials, isDueToday, isOverdue } from '../../lib/formatters';
import { useTimeTracker } from '../../context/TimeTrackerContext';

const COLUMNS = [
  { id: 'To do', dot: '#94a3b8' },
  { id: 'In progress', dot: '#8b5cf6' },
  { id: 'Review', dot: '#f59e0b' },
  { id: 'Done', dot: '#10b981' },
];

const CATEGORY_BADGES = {
  Design:
    'bg-[#7c3aed]/15 text-[#6d28d9] dark:bg-[#7c3aed]/22 dark:text-[#c4b5fd]',
  Marketing:
    'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/20 dark:text-[#fcd34d]',
  Engineering:
    'bg-[#0ea5e9]/15 text-[#0369a1] dark:bg-[#0ea5e9]/20 dark:text-[#7dd3fc]',
  Product:
    'bg-[#10b981]/15 text-[#047857] dark:bg-[#10b981]/20 dark:text-[#6ee7b7]',
};

const PRIORITY_BADGES = {
  High: 'bg-[#f43f5e]/15 text-[#be123c] dark:bg-[#f43f5e]/18 dark:text-[#fda4af]',
  Medium: 'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/18 dark:text-[#fcd34d]',
  Low: 'bg-[#10b981]/15 text-[#047857] dark:bg-[#10b981]/18 dark:text-[#6ee7b7]',
};

export function KanbanBoard({ tasks = [], onSelectTask, onStatusChange, onAddTask }) {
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
    <div className="grid grid-cols-1 gap-4 items-start md:grid-cols-2 xl:grid-cols-4">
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
            className={`min-h-[260px] rounded-2xl border p-3.5 transition-all duration-200 ${
              isOver
                ? 'border-[var(--accent)] bg-[var(--accent)]/6 shadow-[0_0_0_2px_rgba(139,92,246,0.18)]'
                : 'border-[var(--line)] bg-[var(--surface-2)]/65 dark:bg-[#131020]'
            }`}
          >
            {/* Column Header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: col.dot }}
                />
                <h3 className="text-[13.5px] font-bold text-[var(--ink)]">{col.id}</h3>
                <span className="rounded-md bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-[var(--muted)]">
                  {colTasks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onAddTask?.(col.id)}
                aria-label={`Add task to ${col.id}`}
                title={`Add task to ${col.id}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] transition cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Cards */}
            <div className="space-y-3">
              {colTasks.map((t) => {
                const doneSub = (t.subtasks || []).filter((s) => s.done).length;
                const totalSub = (t.subtasks || []).length;
                const attachCount = (t.attachments || []).length;
                const commentCount = (t.comments || []).length;
                const overdue = isOverdue(t.dueDate, t.status);
                const dueToday = isDueToday(t.dueDate);
                const category =
                  t.category && t.category !== 'General'
                    ? t.category
                    : t.project?.tag || t.projectId?.tag || 'Design';
                const projectName = t.project?.name || t.projectId?.name;

                let progressPct = 0;
                if (t.status === 'Done') progressPct = 100;
                else if (totalSub > 0) progressPct = Math.round((doneSub / totalSub) * 100);
                else if (t.status === 'In progress') progressPct = 45;
                else if (t.status === 'Review') progressPct = 80;

                const isCompleteBar = t.status === 'Done' || (totalSub > 0 && doneSub === totalSub);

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
                    className={`group cursor-pointer rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:shadow-[var(--shadow)] dark:border-[#2a2444] dark:bg-[#1a162c] ${
                      draggedId === t._id ? 'opacity-50 scale-[0.98]' : ''
                    }`}
                  >
                    {/* Row 1: Category + Ticket ID | Health pill + Menu */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            CATEGORY_BADGES[category] ||
                            'bg-[var(--surface-2)] text-[var(--muted)]'
                          }`}
                        >
                          {category}
                        </span>
                        <span className="text-[11.5px] font-semibold tabular-nums text-[var(--muted)] truncate">
                          {t.ticketId}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)] dark:bg-[#8b5cf6]/20 dark:text-[#ddd6fe]">
                          {t.health || 'On track'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTask(t);
                          }}
                          aria-label="Task options"
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition cursor-pointer"
                        >
                          <MoreVertical className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Row 2: Title & Description */}
                    <h4 className="mt-2.5 text-[14.5px] font-bold leading-snug text-[var(--ink)]">
                      {t.title}
                    </h4>
                    {t.description && (
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[var(--muted)]">
                        {t.description}
                      </p>
                    )}

                    {/* Row 3: Project + Due Date Pill */}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      {projectName ? (
                        <div className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[var(--muted)]">
                          <Folder className="h-3.5 w-3.5 shrink-0 opacity-80" />
                          <span className="truncate">{projectName}</span>
                        </div>
                      ) : (
                        <span />
                      )}

                      {t.dueDate && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            overdue || dueToday
                              ? 'border-[#f59e0b]/35 bg-[#f59e0b]/15 text-[#b45309] dark:text-[#fcd34d]'
                              : 'border-[var(--line)] bg-[var(--surface-2)]/70 text-[var(--muted)]'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {overdue
                            ? `Overdue · ${formatDueDate(t.dueDate)}`
                            : dueToday
                            ? 'Today'
                            : formatDueDate(t.dueDate)}
                        </span>
                      )}
                    </div>

                    {/* Row 4: Progress Bar */}
                    <div className="mt-3 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${progressPct}%`,
                          backgroundColor: isCompleteBar ? '#10b981' : '#8b5cf6',
                        }}
                      />
                    </div>

                    {/* Row 5: Priority + Counts | Timer + Assignee */}
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--line)]/80 pt-2.5">
                      <div className="flex items-center gap-2.5 text-[11.5px] font-medium text-[var(--muted)]">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            PRIORITY_BADGES[t.priority] || PRIORITY_BADGES.Medium
                          }`}
                        >
                          {t.priority}
                        </span>
                        {totalSub > 0 && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <CheckSquare className="h-3.5 w-3.5" />
                            {doneSub}/{totalSub}
                          </span>
                        )}
                        {attachCount > 0 && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Paperclip className="h-3.5 w-3.5" />
                            {attachCount}
                          </span>
                        )}
                        {commentCount > 0 && (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <MessageSquare className="h-3.5 w-3.5" />
                            {commentCount}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            startTask(t);
                          }}
                          title="Start timer"
                          aria-label="Start timer"
                          className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--surface-2)] text-[var(--accent)] opacity-0 transition group-hover:opacity-100 hover:bg-[var(--accent)] hover:text-white cursor-pointer"
                        >
                          <Play className="h-3 w-3" />
                        </button>
                        {t.assignee && (
                          <div
                            title={t.assignee.name}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold text-[var(--ink)] border border-[var(--line)] shadow-xs"
                            style={{
                              backgroundColor: t.assignee.avatarColor || '#e2e8f0',
                            }}
                          >
                            {getInitials(t.assignee.name)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Column Footer Add Task */}
              <button
                type="button"
                onClick={() => onAddTask?.(col.id)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-[12.5px] font-semibold text-[var(--muted)] hover:bg-[var(--surface)]/65 hover:text-[var(--ink)] transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add task
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
