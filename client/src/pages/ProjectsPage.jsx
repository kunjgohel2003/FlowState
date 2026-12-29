import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FolderKanban, LayoutGrid, List, Plus, Search, Pencil } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { AvatarGroup } from '../components/ui/AvatarGroup';
import { ProgressBar } from '../components/ui/ProgressBar';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { formatDueDate } from '../lib/formatters';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [healthFilter, setHealthFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingProject(null);
      setModalOpen(true);
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const { data: projects = [], isLoading } = useProjects({
    ...(search && { search }),
    ...(statusFilter && { status: statusFilter }),
    ...(healthFilter && { health: healthFilter }),
  });

  const openCreate = () => {
    setEditingProject(null);
    setModalOpen(true);
  };

  const openEdit = (proj, e) => {
    e.stopPropagation();
    setEditingProject(proj);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Projects</h1>
          <p className="text-xs text-[var(--muted)]">
            Track milestones, health, and completion across your workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition"
        >
          <Plus className="h-4 w-4" />
          New project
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
              placeholder="Search projects..."
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] pl-9 pr-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
          >
            <option value="">All statuses</option>
            <option value="Planning">Planning</option>
            <option value="Active">Active</option>
            <option value="Review">Review</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
            className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
          >
            <option value="">All health</option>
            <option value="On track">On track</option>
            <option value="At risk">At risk</option>
            <option value="On hold">On hold</option>
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setView('grid')}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
              view === 'grid'
                ? 'bg-[var(--surface)] text-[var(--accent)] shadow-xs'
                : 'text-[var(--muted)]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to organize tasks, deadlines, and team workload."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Create project
            </button>
          }
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/tasks?project=${p._id}`)}
              className="group cursor-pointer rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs transition hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: p.color || '#7c3aed' }}
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    {p.tag}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => openEdit(p, e)}
                  className="opacity-0 group-hover:opacity-100 rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition"
                  aria-label="Edit project"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>

              <h3 className="mt-2.5 text-base font-extrabold text-[var(--ink)]">{p.name}</h3>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <StatusBadge value={p.status} />
                <StatusBadge value={p.health} />
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--muted)]">
                    {p.doneTasksCount || 0} / {p.tasksCount || 0} tasks
                  </span>
                  <span className="font-bold text-[var(--ink)]">{p.progress || 0}%</span>
                </div>
                <ProgressBar value={p.progress || 0} color={p.color || 'var(--accent)'} />
              </div>

              <div className="mt-4 flex items-center justify-between pt-3 border-t border-[var(--line)]">
                <AvatarGroup members={p.members || []} />
                <span className="text-[11px] font-semibold text-[var(--muted)]">
                  Due {formatDueDate(p.dueDate)}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="px-4 py-3 font-semibold">Project</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Health</th>
                <th className="px-4 py-3 font-semibold">Progress</th>
                <th className="px-4 py-3 font-semibold">Due</th>
                <th className="px-4 py-3 font-semibold">Team</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {projects.map((p) => (
                <tr
                  key={p._id}
                  onClick={() => navigate(`/tasks?project=${p._id}`)}
                  className="cursor-pointer hover:bg-[var(--surface-2)]/60 transition"
                >
                  <td className="px-4 py-3.5 font-bold text-[var(--ink)]">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: p.color || '#7c3aed' }}
                      />
                      <span>{p.name}</span>
                      <span className="text-[11px] font-medium text-[var(--muted)]">({p.tag})</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge value={p.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge value={p.health} />
                  </td>
                  <td className="px-4 py-3.5 w-40">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={p.progress || 0} color={p.color || 'var(--accent)'} />
                      <span className="font-bold">{p.progress || 0}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[var(--muted)]">{formatDueDate(p.dueDate)}</td>
                  <td className="px-4 py-3.5">
                    <AvatarGroup members={p.members || []} max={3} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => openEdit(p, e)}
                      className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ProjectFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        project={editingProject}
      />
    </div>
  );
}
