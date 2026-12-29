import { useState } from 'react';
import { X, Play, Trash2, Plus, Send } from 'lucide-react';
import { useAddComment, useDeleteTask, useUpdateTask } from '../../hooks/useTasks';
import { useMembers } from '../../hooks/useTeam';
import { useTimeTracker } from '../../context/TimeTrackerContext';
import { getInitials, toIsoDate } from '../../lib/formatters';

export function TaskDetailDrawer({ task, onClose }) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const addComment = useAddComment();
  const { data: members = [] } = useMembers();
  const { startTask } = useTimeTracker();

  const [newSubtask, setNewSubtask] = useState('');
  const [commentText, setCommentText] = useState('');

  if (!task) return null;

  const handleFieldChange = (field, value) => {
    updateTask.mutate({ taskId: task._id, [field]: value });
  };

  const handleToggleSubtask = (idx) => {
    const next = (task.subtasks || []).map((s, i) =>
      i === idx ? { _id: s._id, text: s.text, done: !s.done } : { _id: s._id, text: s.text, done: s.done }
    );
    updateTask.mutate({ taskId: task._id, subtasks: next });
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    const next = [
      ...(task.subtasks || []).map((s) => ({ _id: s._id, text: s.text, done: s.done })),
      { text: newSubtask.trim(), done: false },
    ];
    updateTask.mutate({ taskId: task._id, subtasks: next });
    setNewSubtask('');
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addComment.mutateAsync({ taskId: task._id, text: commentText.trim() });
    setCommentText('');
  };

  const handleDelete = async () => {
    await deleteTask.mutateAsync(task._id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[var(--line)] bg-[var(--surface)] shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[var(--surface-2)] px-2.5 py-1 text-xs font-extrabold text-[var(--accent)]">
              {task.ticketId}
            </span>
            <span className="text-xs font-semibold text-[var(--muted)]">
              {task.project?.name || 'Project'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => startTask(task)}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition"
            >
              <Play className="h-3.5 w-3.5" /> Track
            </button>
            <button
              type="button"
              onClick={handleDelete}
              aria-label="Delete task"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] hover:text-[var(--red)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--ink)]">{task.title}</h2>
            {task.description && (
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{task.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">
                Status
              </label>
              <select
                value={task.status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold outline-none focus:border-[var(--accent)]"
              >
                <option value="To do">To do</option>
                <option value="In progress">In progress</option>
                <option value="Review">Review</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">
                Priority
              </label>
              <select
                value={task.priority}
                onChange={(e) => handleFieldChange('priority', e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold outline-none focus:border-[var(--accent)]"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">
                Assignee
              </label>
              <select
                value={task.assignee?._id || ''}
                onChange={(e) => handleFieldChange('assignee', e.target.value || null)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold outline-none focus:border-[var(--accent)]"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">
                Due date
              </label>
              <input
                type="date"
                value={toIsoDate(task.dueDate)}
                onChange={(e) => handleFieldChange('dueDate', e.target.value || null)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* Subtasks */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2.5">
              Subtasks ({(task.subtasks || []).filter((s) => s.done).length}/
              {(task.subtasks || []).length})
            </h3>
            <div className="space-y-1.5">
              {(task.subtasks || []).map((s, idx) => (
                <label
                  key={s._id || idx}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(s.done)}
                    onChange={() => handleToggleSubtask(idx)}
                    className="accent-[var(--accent)]"
                  />
                  <span className={s.done ? 'line-through text-[var(--muted)]' : 'font-medium'}>
                    {s.text}
                  </span>
                </label>
              ))}
            </div>
            <form onSubmit={handleAddSubtask} className="mt-2 flex gap-2">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a subtask..."
                className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-2)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>
          </div>

          {/* Comments */}
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)] mb-2.5">
              Comments ({(task.comments || []).length})
            </h3>
            <div className="space-y-2.5">
              {(task.comments || []).map((c, idx) => (
                <div
                  key={c._id || idx}
                  className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-xs"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white"
                      style={{ backgroundColor: c.author?.avatarColor || '#7c3aed' }}
                    >
                      {getInitials(c.author?.name || 'U')}
                    </span>
                    <span className="font-bold text-[var(--ink)]">
                      {c.author?.name || 'Member'}
                    </span>
                  </div>
                  <p className="text-[var(--muted)]">{c.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="mt-3 flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                disabled={addComment.isPending}
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
}
