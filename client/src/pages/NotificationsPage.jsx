import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/useNotifications';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';
import { formatDueDate, getInitials } from '../lib/formatters';

export function NotificationsPage() {
  const [tab, setTab] = useState('All');
  const { data: notifications = [], isLoading } = useNotifications(tab);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Notifications</h1>
          <p className="text-xs text-[var(--muted)]">
            Stay up to date on task assignments, mentions, and project updates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => markAllRead.mutate()}
          disabled={markAllRead.isPending}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--surface-2)] transition"
        >
          <CheckCheck className="h-4 w-4 text-[var(--accent)]" />
          Mark all as read
        </button>
      </div>

      <div className="flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 w-fit">
        {['All', 'Mentions', 'Updates'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === t
                ? 'bg-[var(--accent)] text-white'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="New task assignments and comment mentions will appear here."
        />
      ) : (
        <div className="divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[var(--surface)]">
          {notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.read && markRead.mutate(n._id)}
              className={`flex cursor-pointer items-center justify-between gap-4 p-4 transition hover:bg-[var(--surface-2)]/50 ${
                !n.read ? 'bg-[var(--accent)]/5' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: n.actor?.avatarColor || '#7c3aed' }}
                >
                  {getInitials(n.actor?.name || 'FS')}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--ink)]">{n.title}</div>
                  <div className="text-xs text-[var(--muted)]">
                    {n.projectName || 'Workspace'} · {formatDueDate(n.createdAt)}
                  </div>
                </div>
              </div>
              {!n.read && (
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
