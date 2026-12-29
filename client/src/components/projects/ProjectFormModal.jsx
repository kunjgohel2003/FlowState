import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { useCreateProject, useDeleteProject, useUpdateProject } from '../../hooks/useProjects';
import { toIsoDate } from '../../lib/formatters';

const COLORS = ['#7c3aed', '#b9b2ff', '#ffcf8b', '#bde6dc', '#f7c8d7', '#38bdf8'];
const TAGS = ['Design', 'Product', 'Marketing', 'Engineering', 'Operations'];
const STATUSES = ['Planning', 'Active', 'Review', 'Completed', 'Archived'];
const HEALTHS = ['On track', 'At risk', 'On hold'];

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
          <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
            Project name
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Website Redesign"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
              Category tag
            </label>
            <select
              value={form.tag}
              onChange={(e) => setForm({ ...form, tag: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              {TAGS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
              Target due date
            </label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">Health</label>
            <select
              value={form.health}
              onChange={(e) => setForm({ ...form, health: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            >
              {HEALTHS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--muted)] mb-2">
            Accent color
          </label>
          <div className="flex items-center gap-2.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm({ ...form, color: c })}
                aria-label={`Select color ${c}`}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  form.color === c ? 'border-[var(--ink)] scale-110' : 'border-transparent'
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
              className="rounded-xl border border-[var(--red)]/30 px-3.5 py-2 text-xs font-semibold text-[var(--red)] hover:bg-[var(--red)]/10 transition"
            >
              Delete project
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
            >
              {project ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
