import { useMemo, useState } from 'react';
import { Bell, Check, Clock, Folder, Search, Trash2, X } from 'lucide-react';
import {
  useClearReadNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '../hooks/useNotifications';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';
import { formatDueDate, getInitials } from '../lib/formatters';

function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  return formatDueDate(dateInput);
}

export function NotificationsPage() {
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');
  const [dismissedIds, setDismissedIds] = useState([]);

  const { data: allNotifications = [], isLoading } = useNotifications('All');
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const clearRead = useClearReadNotifications();

  const visibleNotifications = useMemo(
    () => allNotifications.filter((n) => !dismissedIds.includes(n._id)),
    [allNotifications, dismissedIds]
  );

  const counts = useMemo(() => {
    let unread = 0;
    let mentions = 0;
    let updates = 0;
    for (const n of visibleNotifications) {
      if (!n.read) unread += 1;
      if (n.type === 'Mentions') mentions += 1;
      else if (n.type === 'Updates') updates += 1;
    }
    return {
      All: visibleNotifications.length,
      Unread: unread,
      Mentions: mentions,
      Updates: updates,
    };
  }, [visibleNotifications]);

  const notifications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleNotifications.filter((n) => {
      if (tab === 'Unread' && n.read) return false;
      if (tab === 'Mentions' && n.type !== 'Mentions') return false;
      if (tab === 'Updates' && n.type !== 'Updates') return false;
      if (q) {
        const hay = `${n.title || ''} ${n.projectName || ''} ${n.actor?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleNotifications, tab, search]);

  const handleDismiss = (e, n) => {
    e.stopPropagation();
    if (!n.read) {
      markRead.mutate(n._id);
    }
    setDismissedIds((prev) => [...prev, n._id]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-[var(--ink)]">
            Notifications
          </h1>
          <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)]">
            Stay up to date on task assignments, mentions, and project updates.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {counts.All > counts.Unread && (
            <button
              type="button"
              onClick={() => clearRead.mutate()}
              disabled={clearRead.isPending}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface-2)] transition cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5 text-[var(--muted)]" />
              Clear read
            </button>
          )}

          <button
            type="button"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
            Mark all as Read
          </button>
        </div>
      </div>

      {/* Filter Pills + Pill Search */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'All', label: `All (${counts.All})` },
            { key: 'Unread', label: `Unread (${counts.Unread})` },
            { key: 'Mentions', label: `Mentions (${counts.Mentions})` },
            { key: 'Updates', label: `Updates (${counts.Updates})` },
          ].map((pill) => {
            const active = tab === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setTab(pill.key)}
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
            placeholder="Search notifications..."
            className="w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all"
          />
        </div>
      </div>

      {/* Notification Cards */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="New task assignments and comment mentions will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const isMention = n.type === 'Mentions';
            const avatarBg = n.actor?.avatarColor || '#e2e8f0';
            const isDarkAvatar = avatarBg.toLowerCase() === '#7c3aed';

            return (
              <div
                key={n._id}
                onClick={() => markRead.mutate({ notificationId: n._id, read: !n.read })}
                title={n.read ? 'Click to mark as unread' : 'Click to mark as read'}
                className={`group flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-4 shadow-xs transition-all duration-150 hover:border-[var(--accent)]/45 hover:shadow-[var(--shadow)] ${
                  !n.read
                    ? 'border-[var(--line)] border-l-[3px] border-l-[var(--accent)] bg-gradient-to-r from-[var(--accent)]/[0.08] via-[var(--surface)] to-[var(--surface)]'
                    : 'border-[var(--line)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-extrabold border border-[var(--line)] ${
                      isDarkAvatar ? 'text-white' : 'text-[#161224]'
                    }`}
                    style={{ backgroundColor: avatarBg }}
                  >
                    {getInitials(n.actor?.name || 'FS')}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13.5px] font-bold text-[var(--ink)]">
                        {n.title}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          isMention
                            ? 'bg-[#7c3aed]/15 text-[#6d28d9] dark:bg-[#8b5cf6]/20 dark:text-[#c4b5fd]'
                            : 'bg-[#0ea5e9]/15 text-[#0369a1] dark:bg-[#0ea5e9]/20 dark:text-[#7dd3fc]'
                        }`}
                      >
                        {n.type || 'Updates'}
                      </span>
                      {!n.read && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-3 text-[12px] text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Folder className="h-3.5 w-3.5 opacity-80" />
                        {n.projectName || 'Workspace'}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 opacity-80" />
                        {formatRelativeTime(n.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleDismiss(e, n)}
                  aria-label="Dismiss notification"
                  title="Dismiss"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
