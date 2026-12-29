import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckSquare, Columns3, List, Plus, Search } from 'lucide-react';
import { useTasks, useUpdateTask } from '../hooks/useTasks';
import { useProjects } from '../hooks/useProjects';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskListView } from '../components/tasks/TaskListView';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskDetailDrawer } from '../components/tasks/TaskDetailDrawer';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';

export function TasksPage() {
  const [searchParams] = useSearchParams();
  const initialProject = searchParams.get('project') || '';

  const [view, setView] = useState('board');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState(initialProject);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const { data: projects = [] } = useProjects();
  const { data: tasks = [], isLoading } = useTasks({
    ...(search && { search }),
    ...(projectFilter && { projectId: projectFilter }),
    ...(priorityFilter && { priority: priorityFilter }),
  });
  const updateTask = useUpdateTask();

  const selectedTask = tasks.find((t) => t._id === selectedTaskId) || null;

  const handleStatusChange = (taskId, status) => {
    updateTask.mutate({ taskId, status });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Tasks</h1>
          <p className="text-xs text-[var(--muted)]">
            Drag cards across columns or switch to list view to manage deliverables.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition"
        >
          <Plus className="h-4 w-4" />
          New task
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks or FS-101..."
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-9 pr-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
          >
            <option value="">All projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
          >
            <option value="">All priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setView('board')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              view === 'board'
                ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--muted)]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            Board
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              view === 'list'
                ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--muted)]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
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
        defaultProjectId={projectFilter}
      />
      <TaskDetailDrawer task={selectedTask} onClose={() => setSelectedTaskId(null)} />
    </div>
  );
}
