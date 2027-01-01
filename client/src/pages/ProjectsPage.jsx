import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Clock, FolderKanban, Layers, LayoutGrid, List, MoreVertical, Plus, Search } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import { AvatarGroup } from '../components/ui/AvatarGroup';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { formatDueDate } from '../lib/formatters';

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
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

  const { data: allProjects = [], isLoading } = useProjects();

  const healthCounts = useMemo(() => {
    const counts = { 'On track': 0, 'At risk': 0, 'On hold': 0 };
    for (const p of allProjects) {
      if (p.health && counts[p.health] !== undefined) {
        counts[p.health] += 1;
      }
    }
    return counts;
  }, [allProjects]);

  const projects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProjects.filter((p) => {
      if (healthFilter && p.health !== healthFilter) return false;
      if (q) {
        const hay = `${p.name || ''} ${p.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allProjects, healthFilter, search]);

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
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-[var(--ink)]">
            Projects
          </h1>
          <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)]">
            Plan, filter, and track every active initiative.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          New project
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: `All (${allProjects.length})`, value: '' },
            { label: `On track (${healthCounts['On track']})`, value: 'On track' },
            { label: `At risk (${healthCounts['At risk']})`, value: 'At risk' },
            { label: `On hold (${healthCounts['On hold']})`, value: 'On hold' },
          ].map((pill) => {
            const active = healthFilter === pill.value;
            return (
              <button
                key={pill.label}
                type="button"
                onClick={() => setHealthFilter(pill.value)}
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

        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all"
          />
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setView('grid')}
            aria-label="Grid view"
            title="Grid view"
            className={`grid h-8 w-8 place-items-center rounded-lg transition-all duration-150 cursor-pointer ${
              view === 'grid'
                ? 'bg-[var(--ink)] text-[var(--surface)] dark:bg-white dark:text-[#161224] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-label="List view"
            title="List view"
            className={`grid h-8 w-8 place-items-center rounded-lg transition-all duration-150 cursor-pointer ${
              view === 'list'
                ? 'bg-[var(--ink)] text-[var(--surface)] dark:bg-white dark:text-[#161224] shadow-xs'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <List className="h-4 w-4" />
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => {
            const doneCount = p.doneTasksCount || 0;
            const totalCount = p.tasksCount || 0;
            const leftCount = Math.max(0, totalCount - doneCount);
            const cardColor = p.color || '#7c3aed';
            const isDarkBg = cardColor.toLowerCase() === '#7c3aed';

            const tagStyle =
              p.tag === 'Product'
                ? 'bg-[#10b981]/15 text-[#047857] dark:bg-[#10b981]/20 dark:text-[#6ee7b7]'
                : p.tag === 'Marketing'
                ? 'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/20 dark:text-[#fcd34d]'
                : p.tag === 'Engineering'
                ? 'bg-[#0ea5e9]/15 text-[#0369a1] dark:bg-[#0ea5e9]/20 dark:text-[#7dd3fc]'
                : 'bg-[#7c3aed]/15 text-[#6d28d9] dark:bg-[#7c3aed]/20 dark:text-[#c4b5fd]';

            const healthStyle =
              p.health === 'At risk'
                ? 'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/20 dark:text-[#fcd34d]'
                : p.health === 'On hold'
                ? 'bg-[var(--surface-2)] text-[var(--muted)]'
                : 'bg-[var(--accent)]/15 text-[var(--accent)] dark:bg-[#8b5cf6]/20 dark:text-[#ddd6fe]';

            return (
              <div
                key={p._id}
                onClick={() => navigate(`/tasks?project=${p._id}`)}
                style={{ borderTop: `3px solid ${cardColor}` }}
                className="group relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:shadow-[var(--shadow)]"
              >
                <div className="p-5">
                  {/* Row 1: Icon + Tag | Health + Menu */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl shadow-xs ${
                          isDarkBg ? 'text-white' : 'text-[#161224]'
                        }`}
                        style={{ backgroundColor: cardColor }}
                      >
                        <Layers className="h-4 w-4" strokeWidth={2.2} />
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tagStyle}`}>
                        {p.tag || 'Project'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${healthStyle}`}>
                        {p.health || 'On track'}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => openEdit(p, e)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition cursor-pointer"
                        aria-label="Edit project"
                      >
                        <MoreVertical className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Row 2: Project Title */}
                  <h3 className="mt-4 text-[17px] font-extrabold tracking-tight text-[var(--ink)] truncate">
                    {p.name}
                  </h3>

                  {/* Row 3: Done / Left | Due Date Pill */}
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-[12.5px]">
                      <span>
                        <strong className="font-extrabold text-[var(--ink)]">{doneCount}</strong>{' '}
                        <span className="text-[var(--muted)]">Done</span>
                      </span>
                      <span>
                        <strong className="font-extrabold text-[var(--ink)]">{leftCount}</strong>{' '}
                        <span className="text-[var(--muted)]">Left</span>
                      </span>
                    </div>

                    {p.dueDate && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                        <Clock className="h-3 w-3" />
                        Due {formatDueDate(p.dueDate)}
                      </span>
                    )}
                  </div>

                  {/* Row 4: Progress Bar + % */}
                  <div className="mt-3.5 flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar value={p.progress || 0} color={cardColor} />
                    </div>
                    <span className="text-[12px] font-extrabold tabular-nums text-[var(--ink)]">
                      {p.progress || 0}%
                    </span>
                  </div>

                  {/* Row 5: Avatars + Member count | Tasks -> */}
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3.5">
                    <div className="flex items-center gap-2.5">
                      <AvatarGroup members={p.members || []} max={3} />
                      <span className="text-[12px] font-medium text-[var(--muted)]">
                        {(p.members || []).length} members
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                      Tasks →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Create a new project dashed card */}
          <button
            type="button"
            onClick={openCreate}
            className="group flex min-h-[214px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)]/30 p-6 text-center transition-all duration-200 hover:border-[var(--accent)]/60 hover:bg-[var(--surface)]/70 cursor-pointer"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface-2)]/70 text-[var(--muted)] transition-colors group-hover:border-[var(--accent)]/50 group-hover:text-[var(--accent)]">
              <Plus className="h-4 w-4" />
            </span>
            <span className="mt-1 text-[14px] font-bold text-[var(--ink)]">
              Create a new project
            </span>
            <span className="text-[12px] text-[var(--muted)]">
              Start planning your next big idea
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => {
            const doneCount = p.doneTasksCount || 0;
            const totalCount = p.tasksCount || 0;
            const leftCount = Math.max(0, totalCount - doneCount);
            const cardColor = p.color || '#7c3aed';
            const isDarkBg = cardColor.toLowerCase() === '#7c3aed';

            const tagStyle =
              p.tag === 'Product'
                ? 'bg-[#10b981]/15 text-[#047857] dark:bg-[#10b981]/20 dark:text-[#6ee7b7]'
                : p.tag === 'Marketing'
                ? 'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/20 dark:text-[#fcd34d]'
                : p.tag === 'Engineering'
                ? 'bg-[#0ea5e9]/15 text-[#0369a1] dark:bg-[#0ea5e9]/20 dark:text-[#7dd3fc]'
                : 'bg-[#7c3aed]/15 text-[#6d28d9] dark:bg-[#7c3aed]/20 dark:text-[#c4b5fd]';

            const healthStyle =
              p.health === 'At risk'
                ? 'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/20 dark:text-[#fcd34d]'
                : p.health === 'On hold'
                ? 'bg-[var(--surface-2)] text-[var(--muted)]'
                : 'bg-[var(--accent)]/15 text-[var(--accent)] dark:bg-[#8b5cf6]/20 dark:text-[#ddd6fe]';

            return (
              <div
                key={p._id}
                onClick={() => navigate(`/tasks?project=${p._id}`)}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-5 py-4 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:shadow-[var(--shadow)] cursor-pointer"
              >
                {/* Icon + Title & Tag */}
                <div className="flex min-w-[210px] items-center gap-3.5">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl shadow-xs ${
                      isDarkBg ? 'text-white' : 'text-[#161224]'
                    }`}
                    style={{ backgroundColor: cardColor }}
                  >
                    <Layers className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-extrabold text-[var(--ink)]">
                      {p.name}
                    </div>
                    <span
                      className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${tagStyle}`}
                    >
                      {p.tag || 'Project'}
                    </span>
                  </div>
                </div>

                {/* Health Pill */}
                <div className="w-24 shrink-0">
                  <span
                    className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${healthStyle}`}
                  >
                    {p.health || 'On track'}
                  </span>
                </div>

                {/* Progress Bar + % complete */}
                <div className="min-w-[160px] flex-1 max-w-[260px] space-y-1.5">
                  <ProgressBar value={p.progress || 0} color={cardColor} />
                  <div className="text-[11.5px] font-medium tabular-nums text-[var(--muted)]">
                    {p.progress || 0}% complete
                  </div>
                </div>

                {/* Done · Left */}
                <div className="w-28 shrink-0 text-[12px] tabular-nums">
                  <strong className="font-extrabold text-[var(--ink)]">{doneCount}</strong>{' '}
                  <span className="text-[var(--muted)]">Done</span>{' '}
                  <span className="text-[var(--muted)]">·</span>{' '}
                  <strong className="font-extrabold text-[var(--ink)]">{leftCount}</strong>{' '}
                  <span className="text-[var(--muted)]">Left</span>
                </div>

                {/* Avatars */}
                <div className="w-24 shrink-0">
                  <AvatarGroup members={p.members || []} max={3} />
                </div>

                {/* Due date */}
                <div className="inline-flex w-24 shrink-0 items-center gap-1.5 text-[12px] font-medium text-[var(--muted)]">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>{formatDueDate(p.dueDate)}</span>
                </div>

                {/* Action button */}
                <button
                  type="button"
                  onClick={(e) => openEdit(p, e)}
                  aria-label="Edit project"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition cursor-pointer"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            );
          })}

          {/* Create a new project dashed row */}
          <button
            type="button"
            onClick={openCreate}
            className="group flex w-full items-center justify-center gap-3.5 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)]/30 px-5 py-5 text-left transition-all duration-200 hover:border-[var(--accent)]/60 hover:bg-[var(--surface)]/70 cursor-pointer"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface-2)]/70 text-[var(--muted)] transition-colors group-hover:border-[var(--accent)]/50 group-hover:text-[var(--accent)]">
              <Plus className="h-4 w-4" />
            </span>
            <div>
              <div className="text-[14px] font-bold text-[var(--ink)]">
                Create a new project
              </div>
              <div className="text-[12px] text-[var(--muted)]">
                Start planning your next big idea
              </div>
            </div>
          </button>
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
