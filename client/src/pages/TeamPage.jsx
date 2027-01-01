import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Search,
  Star,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useMembers, useRemoveMember } from '../hooks/useTeam';
import { useAuth } from '../context/AuthContext';
import { EmptyState, Skeleton } from '../components/ui/Skeleton';
import { InviteMemberModal } from '../components/team/InviteMemberModal';
import { getInitials } from '../lib/formatters';

const AVAIL_PILL = {
  Free: 'bg-[#10b981]/15 text-[#047857] dark:bg-[#10b981]/16 dark:text-[#6ee7b7]',
  Busy: 'bg-[#f59e0b]/15 text-[#b45309] dark:bg-[#f59e0b]/18 dark:text-[#fcd34d]',
  Away: 'bg-[var(--surface-2)] text-[var(--muted)]',
};

const AVAIL_DOT = {
  Free: '#10b981',
  Busy: '#f59e0b',
  Away: '#94a3b8',
};

export function TeamPage() {
  const { user } = useAuth();
  const { data: members = [], isLoading } = useMembers();
  const removeMember = useRemoveMember();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const stats = useMemo(() => {
    let free = 0;
    let busy = 0;
    let away = 0;
    let over = 0;
    let totalAssigned = 0;
    let totalCapacity = 0;

    for (const m of members) {
      const avail = m.availability || 'Free';
      if (avail === 'Free') free += 1;
      else if (avail === 'Busy') busy += 1;
      else if (avail === 'Away') away += 1;

      const assigned = m.assigned || 0;
      const capacity = m.capacity || 10;
      totalAssigned += assigned;
      totalCapacity += capacity;
      if (assigned / capacity >= 0.85) over += 1;
    }

    const utilPct = totalCapacity > 0 ? Math.round((totalAssigned / totalCapacity) * 100) : 0;
    return { free, busy, away, over, totalAssigned, totalCapacity, utilPct };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const avail = m.availability || 'Free';
      const pct = (m.assigned || 0) / (m.capacity || 10);
      if (filter === 'Free' && avail !== 'Free') return false;
      if (filter === 'Busy' && avail !== 'Busy') return false;
      if (filter === 'Away' && avail !== 'Away') return false;
      if (filter === 'Over' && pct < 0.85) return false;
      if (q) {
        const hay = `${m.name || ''} ${m.roleTitle || ''} ${m.email || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [members, filter, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-[var(--ink)]">
            Team
          </h1>
          <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)]">
            Monitor workload, availability, and workspace roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          Invite member
        </button>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Featured purple card */}
        <div className="flex flex-col items-start rounded-2xl bg-gradient-to-br from-[#7c3aed] via-[#8b5cf6] to-[#a855f7] p-5 text-white shadow-[0_12px_28px_rgba(124,58,237,0.32)] transition duration-150 hover:-translate-y-0.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white/20 text-white">
            <Users className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <div className="mt-3.5 text-[13px] font-medium text-white/85">Members</div>
          <div className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight">
            {members.length}
          </div>
          <div className="mt-1.5 text-[12px] font-semibold text-white/85">
            {members.length} of 8 seats used
          </div>
        </div>

        <div className="flex flex-col items-start rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--surface-2)] text-[var(--ink)]">
            <UserCheck className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <div className="mt-3.5 text-[13px] font-medium text-[var(--muted)]">Free now</div>
          <div className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight text-[var(--ink)]">
            {stats.free}
          </div>
          <div className="mt-1.5 text-[12px] font-semibold text-[var(--green)]">
            Ready for new tasks
          </div>
        </div>

        <div className="flex flex-col items-start rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--surface-2)] text-[var(--ink)]">
            <Activity className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <div className="mt-3.5 text-[13px] font-medium text-[var(--muted)]">Total workload</div>
          <div className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight tabular-nums text-[var(--ink)]">
            {stats.totalAssigned} / {stats.totalCapacity}
          </div>
          <div className="mt-1.5 text-[12px] font-semibold text-[var(--green)]">
            {stats.utilPct}% utilised
          </div>
        </div>

        <div className="flex flex-col items-start rounded-2xl border border-[#f43f5e]/35 bg-[#f43f5e]/[0.06] p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[#f43f5e]/60 hover:shadow-[var(--shadow)] dark:bg-[#f43f5e]/[0.08]">
          <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--surface-2)] text-[var(--ink)]">
            <AlertTriangle className="h-[18px] w-[18px]" strokeWidth={2} />
          </span>
          <div className="mt-3.5 text-[13px] font-medium text-[var(--muted)]">
            At / over capacity
          </div>
          <div className="mt-1 text-[26px] leading-tight font-extrabold tracking-tight text-[var(--ink)]">
            {stats.over}
          </div>
          <div className="mt-1.5 text-[12px] font-semibold text-[var(--green)]">
            Reassign or balance load
          </div>
        </div>
      </div>

      {/* Filter Pills + Pill Search */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: `All (${members.length})`, value: 'all' },
            { label: `Free (${stats.free})`, value: 'Free' },
            { label: `Busy (${stats.busy})`, value: 'Busy' },
            { label: `Away (${stats.away})`, value: 'Away' },
            { label: `Over capacity (${stats.over})`, value: 'Over' },
          ].map((pill) => {
            const active = filter === pill.value;
            return (
              <button
                key={pill.value}
                type="button"
                onClick={() => setFilter(pill.value)}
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
            placeholder="Search name or role..."
            className="w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-10 pr-4 py-2 text-[13px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all"
          />
        </div>
      </div>

      {/* Member Rows */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      ) : filteredMembers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching team members"
          description="Try adjusting your availability filter or invite a new teammate."
        />
      ) : (
        <div className="space-y-3">
          {filteredMembers.map((m) => {
            const assigned = m.assigned || 0;
            const capacity = m.capacity || 10;
            const pct = Math.min(100, Math.round((assigned / capacity) * 100));
            const avail = m.availability || 'Free';
            const isSelf = m.id === user?.id || m.email === user?.email;
            const isOwner = m.permission === 'Owner';

            const barColor =
              pct >= 85 ? '#f43f5e' : pct >= 65 ? '#f59e0b' : '#10b981';

            return (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-5 py-4 shadow-xs transition-all duration-150 hover:border-[var(--accent)]/40 hover:shadow-[var(--shadow)]"
              >
                {/* Left: Avatar + Name + Badges + Role/Email */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative shrink-0">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-full text-[13px] font-extrabold text-[var(--ink)] border border-[var(--line)]"
                      style={{
                        backgroundColor: m.avatarColor || '#8b5cf6',
                        color: !m.avatarColor || m.avatarColor === '#7c3aed' ? '#ffffff' : '#161224',
                      }}
                    >
                      {getInitials(m.name)}
                    </div>
                    <span
                      className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--surface)]"
                      style={{ backgroundColor: AVAIL_DOT[avail] || AVAIL_DOT.Free }}
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-[14.5px] font-extrabold text-[var(--ink)]">
                        {m.name}
                      </span>
                      {isSelf && (
                        <span className="rounded-md bg-[var(--accent)] px-2 py-0.5 text-[10.5px] font-bold text-white">
                          You
                        </span>
                      )}
                      <span className="rounded-md border border-[var(--line)] bg-[var(--surface-2)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                        {m.permission || 'Member'}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-[12px] text-[var(--muted)]">
                      {m.roleTitle || 'Member'} · {m.email}
                    </div>
                  </div>
                </div>

                {/* Right: Availability Pill + Workload Bar + Action */}
                <div className="flex items-center gap-5 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                      AVAIL_PILL[avail] || AVAIL_PILL.Free
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: AVAIL_DOT[avail] || AVAIL_DOT.Free }}
                    />
                    {avail}
                  </span>

                  <div className="w-36 sm:w-44 space-y-1.5">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="text-[var(--muted)] font-medium">Workload</span>
                      <span className="tabular-nums">
                        <strong className="font-extrabold text-[var(--ink)]">
                          {assigned} / {capacity}
                        </strong>{' '}
                        <span className="text-[var(--muted)]">({pct}%)</span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>

                  {isOwner ? (
                    <span
                      title="Workspace owner"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--accent)]"
                    >
                      <Star className="h-4 w-4" />
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => removeMember.mutate(m.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--red)] transition cursor-pointer"
                      aria-label={`Remove ${m.name}`}
                      title={`Remove ${m.name}`}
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
