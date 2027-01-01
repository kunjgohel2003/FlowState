import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckSquare, FolderKanban, Plus, Search } from 'lucide-react';
import { CustomSelect } from '../components/ui/CustomSelect';
import { useTasks, useUpdateTask } from '../hooks/useTasks';
import { useProjects } from '../hooks/useProjects';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskListView } from '../components/tasks/TaskListView';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskDetailDrawer } from '../components/tasks/TaskDetailDrawer';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';

const PRESET_PROJECTS = [
  { name: 'Website Redesign', color: '#7c3aed' },
  { name: 'Mobile App v2', color: '#a78bfa' },
  { name: 'Q1 Campaign', color: '#f59e0b' },
  { name: 'Design System 2.0', color: '#38bdf8' },
];

export function TasksPage() {
  const [searchParams] = useSearchParams();
  const initialProject = searchParams.get('project') || '';

  const [view] = useState('board');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState(initialProject);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createStatus, setCreateStatus] = useState('To do');
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const openCreateWithStatus = (status = 'To do') => {
    setCreateStatus(status);
    setCreateOpen(true);
  };

  const { data: projects = [] } = useProjects();
  const { data: allTasks = [], isLoading } = useTasks();
  const updateTask = useUpdateTask();

  const projectDropdownOptions = useMemo(() => {
    const existingNames = new Set(projects.map((p) => (p.name || '').toLowerCase()));
    const dbOptions = projects.map((p) => ({
      id: p._id,
      name: p.name,
      color: p.color || '#8b5cf6',
    }));
    const presetOptions = PRESET_PROJECTS.filter(
      (preset) => !existingNames.has(preset.name.toLowerCase())
    ).map((preset) => ({
      id: `name:${preset.name}`,
      name: preset.name,
      color: preset.color,
    }));
    return [
      { id: '', name: 'All projects', color: '#8b5cf6' },
      ...dbOptions,
      ...presetOptions,
    ];
  }, [projects]);

  const projectScopedTasks = useMemo(() => {
    if (!projectFilter) return allTasks;
    if (projectFilter.startsWith('name:')) {
      const targetName = projectFilter.slice(5).toLowerCase();
      return allTasks.filter((t) => (t.projectId?.name || '').toLowerCase() === targetName);
    }
    return allTasks.filter((t) => (t.projectId?._id || t.projectId) === projectFilter);
  }, [allTasks, projectFilter]);

  const categoryCounts = useMemo(() => {
    const counts = { Design: 0, Product: 0, Marketing: 0, Engineering: 0 };
    for (const t of projectScopedTasks) {
      const cat =
        t.category && counts[t.category] !== undefined
          ? t.category
          : t.projectId?.tag;
      if (cat && counts[cat] !== undefined) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, [projectScopedTasks]);

  const tasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projectScopedTasks.filter((t) => {
      if (categoryFilter) {
        const cat =
          t.category && ['Design', 'Product', 'Marketing', 'Engineering'].includes(t.category)
            ? t.category
            : t.projectId?.tag;
        if (cat !== categoryFilter) return false;
      }
      if (q) {
        const hay = `${t.title || ''} ${t.ticketId || ''} ${t.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projectScopedTasks, categoryFilter, search]);

  const selectedTask = tasks.find((t) => t._id === selectedTaskId) || null;

  const handleStatusChange = (taskId, status) => {
    updateTask.mutate({ taskId, status });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-[var(--ink)]">
            My tasks
          </h1>
          <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)]">
            Drag cards across columns or filter by project and category.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreateWithStatus('To do')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Add task
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Project dropdown (same CSS as Overview Timeframe CustomSelect) */}
        <CustomSelect
          value={projectFilter}
          onChange={setProjectFilter}
          options={projectDropdownOptions.map((opt) => ({
            value: opt.id,
            label: opt.name,
            dot: opt.color,
          }))}
          ariaLabel="Filter by project"
          icon={FolderKanban}
          menuTitle="Projects"
          align="left"
        />

        {/* Category pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: `All (${projectScopedTasks.length})`, value: '' },
            { label: `Design (${categoryCounts.Design})`, value: 'Design' },
            { label: `Product (${categoryCounts.Product})`, value: 'Product' },
            { label: `Marketing (${categoryCounts.Marketing})`, value: 'Marketing' },
            { label: `Engineering (${categoryCounts.Engineering})`, value: 'Engineering' },
          ].map((pill) => {
            const active = categoryFilter === pill.value;
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => setCategoryFilter(pill.value)}
                className={`rounded-[10px] px-3.5 py-2 text-[12.5px] font-semibold transition-all duration-200 cursor-pointer active:scale-[0.97] ${
                  active
                    ? 'border border-transparent bg-[var(--accent)] text-white shadow-[0_4px_14px_rgba(139,92,246,0.32)]'
                    : 'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface-2)]'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Pill search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No tasks found"
          description="Create a task or adjust your filters to see tasks on the board."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Create task
            </button>
          }
        />
      ) : view === 'board' ? (
        <KanbanBoard
          tasks={tasks}
          onSelectTask={(t) => setSelectedTaskId(t._id)}
          onStatusChange={handleStatusChange}
          onAddTask={openCreateWithStatus}
        />
      ) : (
        <TaskListView
          tasks={tasks}
          onSelectTask={(t) => setSelectedTaskId(t._id)}
          onStatusChange={handleStatusChange}
        />
      )}

      <TaskFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultProjectId={projectFilter && !projectFilter.startsWith('name:') ? projectFilter : ''}
        defaultStatus={createStatus}
      />
      <TaskDetailDrawer task={selectedTask} onClose={() => setSelectedTaskId(null)} />
    </div>
  );
}
