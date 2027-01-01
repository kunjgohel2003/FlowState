import { useEffect, useState } from 'react';
import { Tag, Layers, Activity } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { CustomSelect } from '../ui/CustomSelect';
import { useCreateProject, useDeleteProject, useUpdateProject } from '../../hooks/useProjects';
import { toIsoDate } from '../../lib/formatters';

const COLORS = ['#7c3aed', '#b9b2ff', '#ffcf8b', '#bde6dc', '#f7c8d7', '#38bdf8'];
const TAG_OPTIONS = [
  { value: 'Design', label: 'Design', dot: '#a78bfa' },
  { value: 'Product', label: 'Product', dot: '#38bdf8' },
  { value: 'Marketing', label: 'Marketing', dot: '#f59e0b' },
  { value: 'Engineering', label: 'Engineering', dot: '#10b981' },
  { value: 'Operations', label: 'Operations', dot: '#f472b6' },
];
const STATUS_OPTIONS = [
  { value: 'Planning', label: 'Planning', dot: '#94a3b8' },
  { value: 'Active', label: 'Active', dot: '#8b5cf6' },
  { value: 'Review', label: 'Review', dot: '#f59e0b' },
  { value: 'Completed', label: 'Completed', dot: '#10b981' },
  { value: 'Archived', label: 'Archived', dot: '#64748b' },
];
const HEALTH_OPTIONS = [
  { value: 'On track', label: 'On track', dot: '#10b981' },
  { value: 'At risk', label: 'At risk', dot: '#f59e0b' },
  { value: 'On hold', label: 'On hold', dot: '#f43f5e' },
];

export function ProjectFormModal({ open, onClose, project = null }) {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const [form, setForm] = useState({
    name: '',
    tag: 'Product',
    color: '#7c3aed',
    status: 'Active',
    health: 'On track',
    dueDate: '',
  });

  useEffect(() => {
    if (project) {
      setForm({
        name: project.name || '',
        tag: project.tag || 'Product',
        color: project.color || '#7c3aed',
        status: project.status || 'Active',
        health: project.health || 'On track',
        dueDate: toIsoDate(project.dueDate),
      });
    } else {
      setForm({
        name: '',
        tag: 'Product',
        color: '#7c3aed',
        status: 'Active',
        health: 'On track',
        dueDate: '',
      });
    }
  }, [project, open]);

  const busy = createProject.isPending || updateProject.isPending || deleteProject.isPending;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      dueDate: form.dueDate || undefined,
    };
    if (project) {
      await updateProject.mutateAsync({ projectId: project._id, ...payload });
    } else {
      await createProject.mutateAsync(payload);
    }
    onClose();
  };

  const handleDelete = async () => {
    if (!project) return;
    await deleteProject.mutateAsync(project._id);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'Create new project'}
      subtitle="Organize tasks, milestones, and team members in one place."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-[12px] font-semibold text-[var(--muted)]">
            Project name
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Website Redesign"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[var(--muted)]">
              Category tag
            </label>
            <CustomSelect
              value={form.tag}
              onChange={(val) => setForm({ ...form, tag: val })}
              options={TAG_OPTIONS}
              ariaLabel="Category tag"
              icon={Tag}
              menuTitle="Category tag"
              fullWidth
              showSelectedDot
              triggerClassName="!bg-[var(--bg)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[var(--muted)]">
              Target due date
            </label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/20"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[var(--muted)]">
              Status
            </label>
            <CustomSelect
              value={form.status}
              onChange={(val) => setForm({ ...form, status: val })}
              options={STATUS_OPTIONS}
              ariaLabel="Project status"
              icon={Layers}
              menuTitle="Project status"
              fullWidth
              showSelectedDot
              triggerClassName="!bg-[var(--bg)]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-[var(--muted)]">
              Health
            </label>
            <CustomSelect
              value={form.health}
              onChange={(val) => setForm({ ...form, health: val })}
              options={HEALTH_OPTIONS}
              ariaLabel="Project health"
              icon={Activity}
              menuTitle="Project health"
              fullWidth
              showSelectedDot
              triggerClassName="!bg-[var(--bg)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-[12px] font-semibold text-[var(--muted)]">
            Accent color
          </label>
          <div className="flex items-center gap-2.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, color: c })}
                aria-label={`Select color ${c}`}
                className={`h-[30px] w-[30px] rounded-full border-2 transition-all duration-150 cursor-pointer ${
                  form.color === c
                    ? 'scale-110 border-white ring-2 ring-[var(--ink)]/30 dark:ring-white/40'
                    : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          {project ? (
            <button
              type="button"
              disabled={busy}
              onClick={handleDelete}
              className="rounded-xl border border-[var(--red)]/30 px-3.5 py-2.5 text-[13px] font-semibold text-[var(--red)] hover:bg-[var(--red)]/10 transition cursor-pointer"
            >
              Delete project
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--line)] px-4 py-2.5 text-[13px] font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.35)] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
            >
              {project ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
