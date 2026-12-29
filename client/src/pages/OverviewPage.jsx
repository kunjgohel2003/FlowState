import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  CheckCircle2,
  PieChart,
  AlertTriangle,
  ArrowUpRight,
  Calendar,
} from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { useTasks } from '../hooks/useTasks';
import { StatCard } from '../components/ui/StatCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { AvatarGroup } from '../components/ui/AvatarGroup';
import { Skeleton } from '../components/ui/Skeleton';
import { formatDueDate, isDueToday, isOverdue } from '../lib/formatters';

export function OverviewPage() {
  const navigate = useNavigate();
  const { data: projects = [], isLoading: loadingProjects } = useProjects();
  const { data: tasks = [], isLoading: loadingTasks } = useTasks();

  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const onTrackCount = projects.filter((p) => p.health === 'On track').length;
  const openTasks = tasks.filter((t) => t.status !== 'Done').length;
  const doneTasks = tasks.filter((t) => t.status === 'Done').length;
  const compRate = tasks.length > 0 ? Math.round((doneTasks / tasks.length) * 100) : 0;
  const attentionCount = tasks.filter((t) => isDueToday(t.dueDate) || isOverdue(t.dueDate, t.status)).length;

  const statusCounts = ['To do', 'In progress', 'Review', 'Done'].map((st) => ({
    label: st,
    count: tasks.filter((t) => t.status === st).length,
  }));

  const upcomingTasks = tasks.filter((t) => t.status !== 'Done').slice(0, 5);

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
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Overview</h1>
        <p className="text-xs text-[var(--muted)]">
          Live snapshot of your workspace projects, velocity, and upcoming deadlines.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Middle Row: Productivity + Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-extrabold">Productivity breakdown</h2>
            <button
              type="button"
              onClick={() => navigate('/tasks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              Tasks board <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3.5">
            {statusCounts.map((s) => {
              const pct = tasks.length > 0 ? Math.round((s.count / tasks.length) * 100) : 0;
              return (
                <div key={s.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--ink)]">{s.label}</span>
                    <span className="text-[var(--muted)]">
                      {s.count} ({pct}%)
                    </span>
                  </div>
                  <ProgressBar value={pct} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-extrabold">Your schedule</h2>
            <button
              type="button"
              onClick={() => navigate('/calendar')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              View calendar <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-xs text-[var(--muted)] py-6 text-center">
              No upcoming open tasks scheduled.
            </p>
          ) : (
            <div className="divide-y divide-[var(--line)]">
              {upcomingTasks.map((t) => (
                <div
                  key={t._id}
                  onClick={() => navigate('/tasks')}
                  className="flex cursor-pointer items-center justify-between gap-3 py-2.5 hover:bg-[var(--surface-2)]/50 rounded-lg px-2 transition"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[var(--ink)]">{t.title}</div>
                    <div className="text-[11px] text-[var(--muted)]">
                      {t.ticketId} · {t.project?.name || 'Project'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge value={t.priority} />
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--muted)]">
                      <Calendar className="h-3 w-3" />
                      {formatDueDate(t.dueDate)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Project Overview */}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-extrabold">Project overview</h2>
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            View all <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {projects.length === 0 ? (
          <p className="text-xs text-[var(--muted)] py-4 text-center">
            No projects yet. Create one from the Projects page.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.slice(0, 4).map((p) => (
              <div
                key={p._id}
                onClick={() => navigate(`/tasks?project=${p._id}`)}
                className="cursor-pointer rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 hover:border-[var(--accent)]/40 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: p.color || '#7c3aed' }}
                    />
                    <span className="text-sm font-bold text-[var(--ink)]">{p.name}</span>
                  </div>
                  <StatusBadge value={p.health} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>{p.progress || 0}% complete</span>
                  <AvatarGroup members={p.members || []} max={3} />
                </div>
                <div className="mt-2">
                  <ProgressBar value={p.progress || 0} color={p.color || 'var(--accent)'} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
