import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { toIsoDate } from '../lib/formatters';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PRIORITY_STYLES = {
  Urgent:
    'border-l-[3px] border-l-[#f43f5e] bg-[#f43f5e]/12 text-[#be123c] dark:bg-[#f43f5e]/16 dark:text-[#fda4af]',
  High:
    'border-l-[3px] border-l-[#f43f5e] bg-[#f43f5e]/12 text-[#be123c] dark:bg-[#f43f5e]/16 dark:text-[#fda4af]',
  Medium:
    'border-l-[3px] border-l-[#f59e0b] bg-[#f59e0b]/12 text-[#b45309] dark:bg-[#f59e0b]/16 dark:text-[#fcd34d]',
  Low:
    'border-l-[3px] border-l-[#10b981] bg-[#10b981]/12 text-[#047857] dark:bg-[#10b981]/16 dark:text-[#6ee7b7]',
};

export function CalendarPage() {
  const navigate = useNavigate();
  const { data: tasks = [] } = useTasks();
  const [createOpen, setCreateOpen] = useState(false);
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const todayIso = toIsoDate(new Date());

  const cells = useMemo(() => {
    // Monday-first offset: Sun (0) -> 6, Mon (1) -> 0, ...
    const rawFirstDay = new Date(year, month, 1).getDay();
    const offset = (rawFirstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const list = [];
    // Leading days from previous month
    for (let i = offset - 1; i >= 0; i -= 1) {
      const d = prevMonthDays - i;
      const date = new Date(year, month - 1, d);
      list.push({ day: d, iso: toIsoDate(date), inMonth: false });
    }
    // Current month days
    for (let d = 1; d <= daysInMonth; d += 1) {
      const date = new Date(year, month, d);
      list.push({ day: d, iso: toIsoDate(date), inMonth: true });
    }
    // Trailing days from next month to complete the 7-column grid
    const remainder = list.length % 7;
    if (remainder !== 0) {
      const trailing = 7 - remainder;
      for (let d = 1; d <= trailing; d += 1) {
        const date = new Date(year, month + 1, d);
        list.push({ day: d, iso: toIsoDate(date), inMonth: false });
      }
    }
    return list;
  }, [year, month]);

  const tasksByDate = useMemo(() => {
    const map = {};
    for (const t of tasks) {
      const iso = toIsoDate(t.dueDate);
      if (!iso) continue;
      if (!map[iso]) map[iso] = [];
      map[iso].push(t);
    }
    return map;
  }, [tasks]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const monthTaskCount = useMemo(
    () => tasks.filter((t) => toIsoDate(t.dueDate).startsWith(monthPrefix)).length,
    [tasks, monthPrefix]
  );

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const monthNameOnly = cursor.toLocaleDateString('en-US', { month: 'long' });

  const goToday = () => {
    const now = new Date();
    setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-[var(--ink)]">
            Calendar
          </h1>
          <p className="mt-1 text-[13.5px] font-medium text-[var(--muted)]">
            See deadlines and milestones across every project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={goToday}
            className="rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)] active:scale-[0.98] transition-all cursor-pointer"
          >
            Today
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month - 1, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)] active:scale-95 transition-all cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[128px] text-center text-[13.5px] font-extrabold text-[var(--ink)]">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => setCursor(new Date(year, month + 1, 1))}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)] active:scale-95 transition-all cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Add task
          </button>
        </div>
      </div>

      {/* Sub-bar: Month task count + Priority legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
        <div className="flex items-center gap-2 font-medium text-[var(--muted)]">
          <CalendarDays className="h-3.5 w-3.5 text-[var(--muted)]" />
          <span>
            <strong className="font-bold text-[var(--ink)]">{monthTaskCount}</strong> tasks scheduled in{' '}
            {monthNameOnly}
          </span>
        </div>

        <div className="flex items-center gap-4 text-[12px] font-medium text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#f43f5e]" />
            High / Urgent
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
            Medium
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#10b981]" />
            Low
          </span>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xs">
        <div className="min-w-[680px]">
          <div className="grid grid-cols-7 border-b border-[var(--line)] bg-[var(--surface-2)]/60">
            {DAYS.map((day) => (
              <div
                key={day}
                className="px-2.5 py-2 text-center text-[11.5px] font-extrabold text-[var(--ink)]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {cells.map((cell, idx) => {
              const dayTasks = tasksByDate[cell.iso] || [];
              const isToday = cell.iso === todayIso;
              const isLastCol = (idx + 1) % 7 === 0;
              const isLastRow = idx >= cells.length - 7;

              return (
                <div
                  key={cell.iso}
                  className={`min-h-[82px] p-1.5 space-y-1 transition-colors ${
                    !isLastCol ? 'border-r border-[var(--line)]' : ''
                  } ${!isLastRow ? 'border-b border-[var(--line)]' : ''} ${
                    isToday
                      ? 'bg-[var(--accent)]/[0.08]'
                      : cell.inMonth
                      ? 'bg-[var(--surface)] hover:bg-[var(--surface-2)]/25'
                      : 'bg-[#efedf7] dark:bg-[#1a162b]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full text-[11px] font-extrabold ${
                        isToday
                          ? 'bg-[var(--accent)] px-1.5 text-white shadow-[0_2px_8px_rgba(139,92,246,0.45)]'
                          : cell.inMonth
                          ? 'text-[var(--ink)]'
                          : 'text-[#a39db8] dark:text-[#5a5373]'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {isToday && (
                      <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-[var(--accent)]">
                        Today
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((t) => (
                      <button
                        key={t._id}
                        type="button"
                        onClick={() => navigate('/tasks')}
                        title={`${t.ticketId || ''} ${t.title}`}
                        className={`block w-full truncate rounded-md px-1.5 py-0.5 text-left text-[11px] font-semibold transition-all hover:brightness-110 cursor-pointer ${
                          PRIORITY_STYLES[t.priority] || PRIORITY_STYLES.Low
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="px-1 text-[10px] font-bold text-[var(--muted)]">
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <TaskFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
