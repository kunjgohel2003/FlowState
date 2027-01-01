import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Flag,
  FolderKanban,
  Layers,
  Paperclip,
  Play,
  Tag,
  User,
  X,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { CustomSelect } from '../ui/CustomSelect';
import { useCreateTask, useTasks } from '../../hooks/useTasks';
import { useProjects } from '../../hooks/useProjects';
import { useMembers } from '../../hooks/useTeam';
import { useTimeTracker } from '../../context/TimeTrackerContext';
import { toIsoDate } from '../../lib/formatters';

const CATEGORY_OPTIONS = [
  { value: 'Design', label: 'Design', dot: '#a78bfa' },
  { value: 'Product', label: 'Product', dot: '#38bdf8' },
  { value: 'Marketing', label: 'Marketing', dot: '#f59e0b' },
  { value: 'Engineering', label: 'Engineering', dot: '#10b981' },
  { value: 'Operations', label: 'Operations', dot: '#f472b6' },
];

const PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low', dot: '#10b981' },
  { value: 'Medium', label: 'Medium', dot: '#f59e0b' },
  { value: 'High', label: 'High', dot: '#f43f5e' },
];

const BOARD_STATUS_OPTIONS = [
  { value: 'To do', label: 'To do', dot: '#94a3b8' },
  { value: 'In progress', label: 'In progress', dot: '#8b5cf6' },
  { value: 'Review', label: 'Review', dot: '#f59e0b' },
  { value: 'Done', label: 'Done', dot: '#10b981' },
];

const CYCLE_STATUS_OPTIONS = [
  { value: 'On track', label: 'On track', dot: '#10b981' },
  { value: 'At risk', label: 'At risk', dot: '#f59e0b' },
  { value: 'On hold', label: 'On hold', dot: '#f43f5e' },
];

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function TaskFormModal({ open, onClose, defaultProjectId = '', defaultStatus = 'To do' }) {
  const createTask = useCreateTask();
  const { data: projects = [] } = useProjects();
  const { data: tasks = [] } = useTasks();
  const { data: members = [] } = useMembers();
  const { startTask } = useTimeTracker();
  const fileInputRef = useRef(null);

  const nextTicketKey = useMemo(() => {
    let maxNum = 100;
    for (const t of tasks) {
      const m = /^FS-(\d+)$/i.exec(t.ticketId || '');
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
    return `FS-${maxNum + 1}`;
  }, [tasks]);

  const [form, setForm] = useState({
    projectId: defaultProjectId || '',
    title: '',
    description: '',
    category: 'Design',
    status: 'To do',
    cycleStatus: 'On track',
    priority: 'Medium',
    assignee: '',
    dueDate: '',
  });

  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [initialComment, setInitialComment] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [trackImmediately, setTrackImmediately] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm((prev) => ({
      ...prev,
      projectId: defaultProjectId || prev.projectId || projects[0]?._id || '',
      status: defaultStatus || 'To do',
      assignee: prev.assignee || members[0]?.id || '',
    }));
  }, [defaultProjectId, defaultStatus, projects, members, open]);

  const projectOptions = useMemo(
    () =>
      projects.map((p) => ({
        value: p._id,
        label: p.name,
        dot: p.color || '#8b5cf6',
      })),
    [projects]
  );

  const assigneeOptions = useMemo(
    () => [
      { value: '', label: 'Unassigned', dot: '#94a3b8' },
      ...members.map((m) => ({
        value: m.id,
        label: `${m.name}${getInitials(m.name) ? ` (${getInitials(m.name)})` : ''}`,
        dot: '#8b5cf6',
      })),
    ],
    [members]
  );

  const handleAddSubtask = () => {
    const trimmed = subtaskInput.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [...prev, { title: trimmed, done: false }]);
    setSubtaskInput('');
  };

  const setQuickDate = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    setForm((prev) => ({ ...prev, dueDate: toIsoDate(d) }));
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setAttachments((prev) => [
      ...prev,
      ...files.map((f) => ({ name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB` })),
    ]);
    e.target.value = '';
  };

  const resetForm = () => {
    setForm({
      projectId: defaultProjectId || projects[0]?._id || '',
      title: '',
      description: '',
      category: 'Design',
      status: 'To do',
      cycleStatus: 'On track',
      priority: 'Medium',
      assignee: members[0]?.id || '',
      dueDate: '',
    });
    setSubtaskInput('');
    setSubtasks([]);
    setInitialComment('');
    setAttachments([]);
    setTrackImmediately(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await createTask.mutateAsync({
      projectId: form.projectId,
      title: form.title,
      description: form.description,
      category: form.category,
      status: form.status,
      priority: form.priority,
      assignee: form.assignee || null,
      dueDate: form.dueDate || null,
      ...(subtasks.length ? { subtasks } : {}),
    });

    if (trackImmediately && created) {
      startTask(created);
    }

    resetForm();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="New Task"
      title="Add a task"
      maxWidth="max-w-[980px]"
      headerRight={
        <span className="text-[12px] font-semibold tabular-nums text-[var(--muted)]">
          {nextTicketKey}
        </span>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left column */}
          <div className="flex flex-col space-y-3.5 lg:col-span-6">
            <div className="grid grid-cols-12 gap-3.5">
              <div className="col-span-8">
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Task title
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="What needs to be done?"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/25"
                />
              </div>
              <div className="col-span-4">
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Task key
                </label>
                <input
                  type="text"
                  readOnly
                  value={nextTicketKey}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[13.5px] font-semibold tabular-nums text-[var(--ink)] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Add context, links or an expected outcome"
                className="w-full resize-none rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/25"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[12px] font-bold text-[var(--ink)]">
                  Subtasks (0/{subtasks.length})
                </label>
                <span className="text-[11px] font-medium text-[var(--muted)]">
                  Checklist items
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={subtaskInput}
                  onChange={(e) => setSubtaskInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  placeholder="Add subtask..."
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/25"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="shrink-0 rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/50 px-4 py-2.5 text-[13px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)] transition cursor-pointer"
                >
                  Add
                </button>
              </div>
              {subtasks.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {subtasks.map((st, idx) => (
                    <li
                      key={`${st.title}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--bg)]/60 px-2.5 py-1.5 text-[12px] text-[var(--ink)]"
                    >
                      <span className="truncate">{st.title}</span>
                      <button
                        type="button"
                        onClick={() => setSubtasks((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[var(--muted)] hover:text-[var(--red)] cursor-pointer"
                        aria-label="Remove subtask"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-1 flex-col">
              <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                Initial comment
              </label>
              <textarea
                rows={3}
                value={initialComment}
                onChange={(e) => setInitialComment(e.target.value)}
                placeholder="Write an initial note or comment (optional)..."
                className="min-h-[88px] w-full flex-1 resize-none rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)]/70 outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/25"
              />
            </div>
          </div>

          {/* Right column */}
          <div className="flex flex-col space-y-3.5 lg:col-span-6">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Project
                </label>
                <CustomSelect
                  value={form.projectId}
                  onChange={(val) => setForm({ ...form, projectId: val })}
                  options={
                    projectOptions.length
                      ? projectOptions
                      : [{ value: '', label: 'Select project', dot: '#8b5cf6' }]
                  }
                  ariaLabel="Project"
                  icon={FolderKanban}
                  menuTitle="Project"
                  fullWidth
                  showSelectedDot
                  triggerClassName="!bg-[var(--bg)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Category
                </label>
                <CustomSelect
                  value={form.category}
                  onChange={(val) => setForm({ ...form, category: val })}
                  options={CATEGORY_OPTIONS}
                  ariaLabel="Category"
                  icon={Tag}
                  menuTitle="Category"
                  fullWidth
                  showSelectedDot
                  triggerClassName="!bg-[var(--bg)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Assignee
                </label>
                <CustomSelect
                  value={form.assignee}
                  onChange={(val) => setForm({ ...form, assignee: val })}
                  options={assigneeOptions}
                  ariaLabel="Assignee"
                  icon={User}
                  menuTitle="Assignee"
                  fullWidth
                  triggerClassName="!bg-[var(--bg)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Priority
                </label>
                <CustomSelect
                  value={form.priority}
                  onChange={(val) => setForm({ ...form, priority: val })}
                  options={PRIORITY_OPTIONS}
                  ariaLabel="Priority"
                  icon={Flag}
                  menuTitle="Priority"
                  fullWidth
                  showSelectedDot
                  triggerClassName="!bg-[var(--bg)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Board status
                </label>
                <CustomSelect
                  value={form.status}
                  onChange={(val) => setForm({ ...form, status: val })}
                  options={BOARD_STATUS_OPTIONS}
                  ariaLabel="Board status"
                  icon={Layers}
                  menuTitle="Board status"
                  fullWidth
                  showSelectedDot
                  triggerClassName="!bg-[var(--bg)]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-bold text-[var(--ink)]">
                  Cycle status
                </label>
                <CustomSelect
                  value={form.cycleStatus}
                  onChange={(val) => setForm({ ...form, cycleStatus: val })}
                  options={CYCLE_STATUS_OPTIONS}
                  ariaLabel="Cycle status"
                  icon={Activity}
                  menuTitle="Cycle status"
                  fullWidth
                  showSelectedDot
                  triggerClassName="!bg-[var(--bg)]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label className="text-[12px] font-bold text-[var(--ink)]">Due date</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuickDate(0)}
                    className="rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1 text-[11.5px] font-semibold text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--ink)] transition cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickDate(1)}
                    className="rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1 text-[11.5px] font-semibold text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--ink)] transition cursor-pointer"
                  >
                    Tomorrow
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, dueDate: '' }))}
                    className="rounded-full border border-[var(--line)] bg-[var(--surface-2)]/60 px-3 py-1 text-[11.5px] font-semibold text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--ink)] transition cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink)] outline-none transition-all focus:border-[var(--accent)] focus:ring-3 focus:ring-[var(--accent)]/25"
              />
            </div>

            <div className="flex flex-1 flex-col">
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-[12px] font-bold text-[var(--ink)]">
                  Attachments ({attachments.length})
                </label>
                <span className="text-[11px] font-medium text-[var(--muted)]">Any file</span>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleFilesChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex min-h-[76px] w-full flex-1 items-center justify-between rounded-xl border border-dashed border-[var(--line)] bg-[var(--bg)]/60 px-4 py-3 text-left transition hover:border-[var(--accent)]/50 hover:bg-[var(--surface-2)]/30 cursor-pointer"
              >
                <span className="flex items-center gap-2 truncate text-[13px] text-[var(--muted)]">
                  <Paperclip className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">
                    {attachments.length > 0
                      ? attachments.map((a) => a.name).join(', ')
                      : 'Choose files to attach'}
                  </span>
                </span>
                <span className="shrink-0 text-[11.5px] font-semibold text-[var(--muted)]">
                  Browse files
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
          <label className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--bg)]/70 px-3.5 py-2 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]/40 transition cursor-pointer select-none">
            <input
              type="checkbox"
              checked={trackImmediately}
              onChange={(e) => setTrackImmediately(e.target.checked)}
              className="h-4 w-4 rounded border-[var(--line)] accent-[var(--accent)] cursor-pointer"
            />
            <Play className="h-3 w-3 text-[var(--muted)]" />
            <span>Track this task immediately</span>
          </label>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--line)] px-4 py-2 text-[13px] font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createTask.isPending}
              className="rounded-xl bg-[var(--accent)] px-5 py-2 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.35)] hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
            >
              {createTask.isPending ? 'Adding...' : 'Add task'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
