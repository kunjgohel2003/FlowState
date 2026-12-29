import { useState } from 'react';
import { UserPlus, Trash2, Users } from 'lucide-react';
import { useMembers, useRemoveMember, useUpdateMemberRole } from '../hooks/useTeam';
import { ProgressBar } from '../components/ui/ProgressBar';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';
import { InviteMemberModal } from '../components/team/InviteMemberModal';
import { getInitials } from '../lib/formatters';

const AVAIL_STYLES = {
  Free: 'bg-[var(--green)]/12 text-[var(--green)]',
  Busy: 'bg-[var(--orange)]/12 text-[var(--orange)]',
  Away: 'bg-[var(--muted)]/15 text-[var(--muted)]',
};

export function TeamPage() {
  const { data: members = [], isLoading } = useMembers();
  const updateRole = useUpdateMemberRole();
  const removeMember = useRemoveMember();
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Team</h1>
          <p className="text-xs text-[var(--muted)]">
            Manage workspace members, availability, workload capacity, and RBAC roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition"
        >
          <UserPlus className="h-4 w-4" />
          Invite member
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No team members yet"
          description="Invite teammates to collaborate on projects and tasks."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((m) => {
            const pct = Math.min(100, Math.round(((m.assigned || 0) / (m.capacity || 10)) * 100));
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: m.avatarColor || '#7c3aed' }}
                    >
                      {getInitials(m.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-[var(--ink)]">{m.name}</div>
                      <div className="truncate text-xs text-[var(--muted)]">{m.roleTitle}</div>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      AVAIL_STYLES[m.availability] || AVAIL_STYLES.Free
                    }`}
                  >
                    {m.availability || 'Free'}
                  </span>
                </div>

                <div className="text-xs text-[var(--muted)] truncate">{m.email}</div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--muted)]">Workload</span>
                    <span className="font-bold text-[var(--ink)]">
                      {m.assigned || 0} / {m.capacity || 10} tasks
                    </span>
                  </div>
                  <ProgressBar value={pct} />
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--line)]">
                  <select
                    value={m.permission}
                    disabled={m.permission === 'Owner'}
                    onChange={(e) =>
                      updateRole.mutate({ userId: m.id, permission: e.target.value })
                    }
                    className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold outline-none disabled:opacity-60"
                  >
                    <option value="Owner">Owner</option>
                    <option value="Manager">Manager</option>
                    <option value="Member">Member</option>
                    <option value="Viewer">Viewer</option>
                  </select>

                  {m.permission !== 'Owner' && (
                    <button
                      type="button"
                      onClick={() => removeMember.mutate(m.id)}
                      className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--red)] transition"
                      aria-label={`Remove ${m.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </div>
  );
}
