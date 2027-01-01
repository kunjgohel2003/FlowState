import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  PieChart,
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Sparkles,
  Plus,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Layers,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../hooks/useProjects';
import { useTasks, useUpdateTask } from '../hooks/useTasks';
import { StatCard } from '../components/ui/StatCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { AvatarGroup } from '../components/ui/AvatarGroup';
import { Skeleton } from '../components/ui/Skeleton';
import { CustomSelect } from '../components/ui/CustomSelect';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { formatDueDate, isDueToday, isOverdue } from '../lib/formatters';

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function OverviewPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: projects = [], isLoading: loadingProjects } = useProjects();
  const { data: tasks = [], isLoading: loadingTasks } = useTasks();
  const updateTask = useUpdateTask();

  const [range, setRange] = useState('month');
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const now = new Date();
  const [schedMonth, setSchedMonth] = useState(
    () => new Date(now.getFullYear(), now.getMonth(), 1)
  );
  const [selectedDay, setSelectedDay] = useState(() => now.getDate());
  const currentMonthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthLabel = prevMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const todayEyebrow = now
    .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    .toUpperCase();
  const rawFirst = user?.name?.trim().split(/\s+/)[0] || '';
  const firstName = rawFirst
    ? rawFirst.charAt(0).toUpperCase() + rawFirst.slice(1)
    : 'there';

  const filteredTasks = tasks.filter((t) => {
    if (range === 'all' || !t.dueDate) return true;
    const d = new Date(t.dueDate);
    if (range === 'month') {
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }
    if (range === 'prevMonth') {
      return (
        d.getMonth() === prevMonthDate.getMonth() && d.getFullYear() === prevMonthDate.getFullYear()
      );
    }
    return true;
  });

  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const onTrackCount = projects.filter((p) => p.health === 'On track').length;
  const openTasks = filteredTasks.filter((t) => t.status !== 'Done').length;
  const doneTasks = filteredTasks.filter((t) => t.status === 'Done').length;
  const compRate =
    filteredTasks.length > 0 ? Math.round((doneTasks / filteredTasks.length) * 100) : 0;
  const attentionCount = filteredTasks.filter(
    (t) => isDueToday(t.dueDate) || isOverdue(t.dueDate, t.status)
  ).length;

  const statusCounts = ['To do', 'In progress', 'Review', 'Done'].map((st) => ({
    label: st,
    count: tasks.filter((t) => t.status === st).length,
  }));
  const boardDoneCount = tasks.filter((t) => t.status === 'Done').length;
  const boardCompRate = tasks.length > 0 ? Math.round((boardDoneCount / tasks.length) * 100) : 0;

  // 7-day productivity bar chart data (Mon..Sun)
  const dayLetters = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const dayFullNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dayBuckets = [0, 0, 0, 0, 0, 0, 0];
  filteredTasks.forEach((t) => {
    const dt = t.updatedAt || t.createdAt;
    if (!dt) return;
    const jsDay = new Date(dt).getDay(); // 0=Sun..6=Sat
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    dayBuckets[idx] += 1;
  });
  const maxBucket = Math.max(...dayBuckets);
  const bars =
    maxBucket > 0
      ? dayBuckets.map((c) => Math.max(18, Math.round((c / maxBucket) * 95)))
      : range === 'prevMonth'
        ? [50, 72, 64, 80, 70, 48, 60]
        : [42, 60, 82, 54, 95, 68, 76];
  const peakIndex = bars.indexOf(Math.max(...bars));
  const peakDay = dayFullNames[peakIndex];
  const totalDoneChart = doneTasks > 0 ? doneTasks : filteredTasks.length;
  const dailyAvg = (totalDoneChart / 7).toFixed(1);

  // Mini-calendar grid (Mon..Sun)
  const schedYear = schedMonth.getFullYear();
  const schedMonthIdx = schedMonth.getMonth();
  const schedMonthLabel = schedMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const firstWeekdayMon = (new Date(schedYear, schedMonthIdx, 1).getDay() + 6) % 7;
  const daysInSchedMonth = new Date(schedYear, schedMonthIdx + 1, 0).getDate();
  const prevMonthDays = new Date(schedYear, schedMonthIdx, 0).getDate();

  const miniCells = [];
  for (let i = firstWeekdayMon - 1; i >= 0; i -= 1) {
    miniCells.push({ day: prevMonthDays - i, outside: true });
  }
  for (let d = 1; d <= daysInSchedMonth; d += 1) {
    miniCells.push({ day: d, outside: false });
  }
  while (miniCells.length % 7 !== 0) {
    miniCells.push({
      day: miniCells.length - (firstWeekdayMon + daysInSchedMonth) + 1,
      outside: true,
    });
  }

  const taskDaySet = new Set(
    tasks
      .filter((t) => t.dueDate)
      .map((t) => new Date(t.dueDate))
      .filter((d) => d.getFullYear() === schedYear && d.getMonth() === schedMonthIdx)
      .map((d) => d.getDate())
  );

  const selectedDayTasks = tasks.filter((t) => {
    if (!t.dueDate) return false;
    const d = new Date(t.dueDate);
    return (
      d.getFullYear() === schedYear &&
      d.getMonth() === schedMonthIdx &&
      d.getDate() === selectedDay
    );
  });

  const agendaTasks =
    selectedDayTasks.length > 0
      ? selectedDayTasks.slice(0, 3)
      : filteredTasks.filter((t) => t.status !== 'Done').slice(0, 3);

  const upcomingTasks = filteredTasks.filter((t) => t.status !== 'Done').slice(0, 5);

  if (loadingProjects || loadingTasks) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold tracking-[0.9px] text-[var(--muted)]">
            {todayEyebrow}
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[var(--ink)]">
            <span>
              {getTimeGreeting()}, {firstName}
            </span>
            <Sparkles className="h-5 w-5 text-[var(--accent)] shrink-0" />
          </h1>
          <p className="mt-0.5 text-s text-[var(--muted)]">
            Here’s what needs your attention today.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <CustomSelect
            value={range}
            onChange={setRange}
            ariaLabel="Select month or range"
            options={[
              { value: 'month', label: currentMonthLabel, dot: '#10b981' },
              { value: 'prevMonth', label: prevMonthLabel, dot: '#0ea5e9' },
              { value: 'all', label: 'All months', dot: '#f59e0b' },
            ]}
          />

          <button
            type="button"
            onClick={() => setTaskModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13px] font-bold text-white shadow-sm hover:opacity-95 transition"
          >
            <Plus className="h-4 w-4" />
            Create task
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="!mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active projects"
          value={activeProjects}
          detail={`${onTrackCount} on track`}
          icon={FolderKanban}
          onClick={() => navigate('/projects')}
        />
        <StatCard
          label="Open tasks"
          value={openTasks}
          detail={`${tasks.length} total tasks`}
          icon={CheckCircle2}
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          label="Completion rate"
          value={`${compRate}%`}
          detail="Live board ratio"
          icon={PieChart}
          onClick={() => navigate('/tasks')}
        />
        <StatCard
          label="Needs attention"
          value={attentionCount}
          detail="Due today or overdue"
          icon={AlertTriangle}
          variant="warn"
          onClick={() => navigate('/tasks')}
        />
      </div>

      {/* Middle Row: Productivity (1.48fr) + Your schedule (1fr) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.48fr_1fr] gap-5 items-stretch">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-extrabold text-[var(--ink)]">Productivity</h2>
              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition"
              >
                Tasks board <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <strong className="text-[22px] font-extrabold tracking-tight text-[var(--ink)]">
                {totalDoneChart} tasks done
              </strong>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-[var(--green)]">
                <TrendingUp className="h-3 w-3" />
                {compRate}% rate
              </span>
            </div>

            {/* 7-day vertical bar chart with Y-axis scale (0-100) & aligned horizontal gridlines */}
            <div className="mt-5">
              <div className="flex items-stretch gap-2">
                {/* Y-axis scale labels aligned to the 5 gridlines */}
                <div className="flex w-7 shrink-0 flex-col justify-between text-right text-[10px] font-semibold tabular-nums text-[var(--muted)] -my-1.5">
                  {['100', '75', '50', '25', '0'].map((tick) => (
                    <span key={tick}>{tick}</span>
                  ))}
                </div>

                <div className="relative h-44 flex-1">
                  {/* Background gridlines aligned 100% to bar area */}
                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                    {[0, 1, 2, 3, 4].map((line) => (
                      <div key={line} className="w-full border-b border-[var(--line)]/70" />
                    ))}
                  </div>

                  <div className="relative z-10 grid grid-cols-7 gap-3 h-full items-end">
                    {bars.map((val, idx) => {
                      const isPeak = idx === peakIndex;
                      return (
                        <div
                          key={`${range}-${idx}`}
                          className="group relative flex h-full items-end"
                        >
                          {/* Hover value tooltip positioned right above each bar */}
                          <span
                            style={{ bottom: `calc(${val}% + 6px)` }}
                            className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-md bg-[var(--ink)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--surface)] opacity-0 translate-y-1 transition duration-150 group-hover:opacity-100 group-hover:translate-y-0 whitespace-nowrap shadow-sm z-20"
                          >
                            {val}%
                          </span>
                          <span
                            style={{
                              height: `${val}%`,
                              animationDelay: `${idx * 45}ms`,
                            }}
                            className={`animate-bar-grow chart-bar w-full cursor-pointer rounded-t-[8px] ${
                              isPeak ? 'is-peak' : ''
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-2 pl-9 grid grid-cols-7 gap-3 text-center">
                {dayLetters.map((letter, idx) => (
                  <span key={idx} className="text-[11px] font-bold text-[var(--muted)]">
                    {letter}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between text-xs border-t border-[var(--line)] pt-3.5">
              <span className="text-[var(--muted)]">
                Busiest day was <strong className="text-[var(--ink)]">{peakDay}</strong>
              </span>
              <span className="font-extrabold text-[var(--ink)]">
                {filteredTasks.length}{' '}
                <em className="not-italic text-[11px] font-semibold text-[var(--green)] ml-1">
                  {statusCounts.find((s) => s.label === 'In progress')?.count || 0} active
                </em>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)]/70 px-3.5 py-2.5 text-left">
                <div className="text-[11px] font-medium text-[var(--muted)]">Total tasks</div>
                <div className="text-[13px] font-extrabold text-[var(--ink)] mt-0.5">
                  {filteredTasks.length} tasks
                </div>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)]/70 px-3.5 py-2.5 text-left">
                <div className="text-[11px] font-medium text-[var(--muted)]">Daily average</div>
                <div className="text-[13px] font-extrabold text-[var(--ink)] mt-0.5">
                  {dailyAvg} / day
                </div>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)]/70 px-3.5 py-2.5 text-left">
                <div className="text-[11px] font-medium text-[var(--muted)]">Peak velocity</div>
                <div className="text-[13px] font-extrabold text-[var(--ink)] mt-0.5">
                  {peakDay} ({bars[peakIndex]}%)
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-extrabold text-[var(--ink)]">Your schedule</h2>
              <button
                type="button"
                onClick={() => navigate('/calendar')}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition"
              >
                View calendar <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between mb-3">
              <strong className="text-[15px] font-extrabold text-[var(--ink)]">{schedMonthLabel}</strong>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSchedMonth(new Date(schedYear, schedMonthIdx - 1, 1));
                    setSelectedDay(1);
                  }}
                  aria-label="Previous month"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--surface-3)] transition"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSchedMonth(new Date(schedYear, schedMonthIdx + 1, 1));
                    setSelectedDay(1);
                  }}
                  aria-label="Next month"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--surface-3)] transition"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Mini Calendar Grid (M T W T F S S) */}
            <div className="grid grid-cols-7 gap-y-1 text-center mb-1">
              {dayLetters.map((d, i) => (
                <div key={i} className="text-xs font-bold text-[var(--muted)] py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1 text-center">
              {miniCells.map((cell, idx) => {
                const isSelected = !cell.outside && cell.day === selectedDay;
                const hasTask = !cell.outside && taskDaySet.has(cell.day);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={cell.outside}
                    onClick={() => !cell.outside && setSelectedDay(cell.day)}
                    className="flex flex-col items-center justify-center py-0.5 disabled:cursor-default"
                  >
                    <span
                      className={`relative flex h-8 w-8 flex-col items-center justify-center rounded-full text-[13px] font-semibold transition ${
                        cell.outside
                          ? 'text-[var(--muted)]/45'
                          : isSelected
                            ? 'bg-[var(--accent)] text-white font-bold shadow-[0_3px_10px_rgba(124,58,237,0.35)]'
                            : 'text-[var(--ink)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      {cell.day}
                      {hasTask && (
                        <span
                          className={`absolute bottom-1 h-1 w-1 rounded-full ${
                            isSelected ? 'bg-white' : 'bg-[var(--purple)]'
                          }`}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Agenda list */}
          <div className="mt-3 border-t border-[var(--line)] pt-2 divide-y divide-[var(--line)]">
            {agendaTasks.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-4 text-center">
                No tasks scheduled for this month.
              </p>
            ) : (
              agendaTasks.map((t, idx) => {
                const dotColor =
                  t.priority === 'High'
                    ? 'bg-[var(--orange)]'
                    : idx === 0
                      ? 'bg-[var(--accent)]'
                      : 'bg-[var(--purple)]';
                return (
                  <div
                    key={t._id}
                    onClick={() => navigate('/tasks')}
                    className="flex cursor-pointer items-start gap-3 py-2.5 hover:bg-[var(--surface-2)]/50 rounded-lg px-1.5 transition"
                  >
                    <span className="text-xs font-semibold text-[var(--muted)] w-14 shrink-0 pt-0.5 tabular-nums">
                      {t.dueDate ? formatDueDate(t.dueDate) : t.ticketId}
                    </span>
                    <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13.5px] font-bold text-[var(--ink)]">{t.title}</div>
                      <div className="truncate text-xs text-[var(--muted)]">
                        {t.project?.name || 'Workspace'} · {t.ticketId}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Project overview (1.62fr) + Tasks & upcoming (1fr) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.62fr_1fr] gap-5 items-stretch">
        {/* Project overview */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-extrabold text-[var(--ink)]">Project overview</h2>
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {projects.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-8 text-center">
                No projects yet. Create one from the Projects page.
              </p>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {projects.slice(0, 4).map((p) => {
                  const bg = p.color || '#7c3aed';
                  const isDarkBg = bg.toLowerCase() === '#7c3aed';
                  const count = p.tasksCount || 0;
                  return (
                    <div
                      key={p._id}
                      onClick={() => navigate(`/tasks?project=${p._id}`)}
                      className="group flex cursor-pointer items-center justify-between gap-4 py-4 first:pt-1 last:pb-1 hover:bg-[var(--surface-2)]/40 rounded-xl px-2 -mx-2 transition"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs"
                          style={{
                            backgroundColor: bg,
                            color: isDarkBg ? '#ffffff' : '#161224',
                          }}
                        >
                          <Layers className="h-[18px] w-[18px]" strokeWidth={1.9} />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="truncate text-[13.5px] font-extrabold text-[var(--ink)]">
                            {p.name}
                          </div>
                          <div className="text-[11.5px] text-[var(--muted)]">
                            {count} {count === 1 ? 'task' : 'tasks'} · Due {formatDueDate(p.dueDate)}
                          </div>
                          <ProgressBar
                            value={p.progress || 0}
                            color={bg}
                            height="h-[5px]"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <StatusBadge value={p.health} />
                        <span className="text-xs font-extrabold text-[var(--ink)] tabular-nums w-8 text-right">
                          {p.progress || 0}%
                        </span>
                        <AvatarGroup members={p.members || []} max={3} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Tasks & upcoming */}
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-extrabold text-[var(--ink)]">Tasks &amp; upcoming</h2>
              <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--muted)] hover:text-[var(--accent)] transition"
              >
                View all <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Donut Chart + Status Legend */}
            {(() => {
              const total = tasks.length || 1;
              const radius = 44;
              const circumference = 2 * Math.PI * radius;
              const segments = [
                { label: 'To do', count: statusCounts[0].count, color: '#9ca3af' },
                { label: 'In progress', count: statusCounts[1].count, color: '#8b5cf6' },
                { label: 'Review', count: statusCounts[2].count, color: '#f59e0b' },
                { label: 'Done', count: statusCounts[3].count, color: '#34d399' },
              ];
              let offsetAcc = 0;

              return (
                <div className="flex items-center gap-6 mb-5">
                  <div className="relative h-28 w-28 shrink-0">
                    <svg viewBox="0 0 112 112" className="h-full w-full -rotate-90">
                      <circle
                        cx="56"
                        cy="56"
                        r={radius}
                        fill="none"
                        stroke="var(--surface-2)"
                        strokeWidth="12"
                      />
                      {tasks.length > 0 &&
                        segments.map((seg) => {
                          if (seg.count === 0) return null;
                          const segLen = (seg.count / total) * circumference;
                          const dashArray = `${segLen} ${circumference}`;
                          const dashOffset = -offsetAcc;
                          offsetAcc += segLen;
                          return (
                            <circle
                              key={seg.label}
                              cx="56"
                              cy="56"
                              r={radius}
                              fill="none"
                              stroke={seg.color}
                              strokeWidth="12"
                              strokeDasharray={dashArray}
                              strokeDashoffset={dashOffset}
                              className="transition-all duration-500"
                            />
                          );
                        })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-xl font-extrabold tracking-tight text-[var(--ink)]">
                        {boardCompRate}%
                      </span>
                      <span className="text-[10px] font-semibold text-[var(--muted)]">
                        Completed
                      </span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-2">
                    {segments.map((seg) => (
                      <div key={seg.label} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="font-medium text-[var(--ink)]">{seg.label}</span>
                        </div>
                        <span className="font-extrabold text-[var(--ink)] tabular-nums">
                          {seg.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Upcoming Tasks Checklist */}
          <div className="border-t border-[var(--line)] pt-2 divide-y divide-[var(--line)]">
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-4 text-center">
                All tasks completed!
              </p>
            ) : (
              upcomingTasks.slice(0, 3).map((t) => {
                const dueToday = isDueToday(t.dueDate);
                const overdue = isOverdue(t.dueDate, t.status);
                const tomorrowDate = new Date();
                tomorrowDate.setDate(tomorrowDate.getDate() + 1);
                const isTomorrow =
                  t.dueDate &&
                  new Date(t.dueDate).toDateString() === tomorrowDate.toDateString();
                const dueText = dueToday
                  ? 'Today'
                  : isTomorrow
                    ? 'Tomorrow'
                    : overdue
                      ? `Overdue · ${formatDueDate(t.dueDate)}`
                      : formatDueDate(t.dueDate);

                return (
                  <div
                    key={t._id}
                    onClick={() => navigate('/tasks')}
                    className="flex cursor-pointer items-center justify-between gap-3 py-3 hover:bg-[var(--surface-2)]/40 rounded-xl px-1.5 -mx-1.5 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateTask.mutate({ taskId: t._id, status: 'Done' });
                        }}
                        aria-label={`Mark ${t.title} as done`}
                        className="h-[18px] w-[18px] shrink-0 rounded-[5px] border border-[var(--line)] bg-[var(--bg)] hover:border-[var(--accent)] transition"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-bold text-[var(--ink)]">
                          {t.title}
                        </div>
                        <div className="truncate text-[11px] text-[var(--muted)]">
                          {t.project?.name || 'Project'} · {t.ticketId}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <StatusBadge value={t.priority} />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          dueToday || overdue
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-[var(--surface-2)] text-[var(--muted)]'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {dueText}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <TaskFormModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
    </div>
  );
}
