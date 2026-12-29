import { getInitials } from '../../lib/formatters';

export function AvatarGroup({ members = [], max = 4, size = 'sm' }) {
  const visible = members.slice(0, max);
  const extra = members.length - visible.length;
  const dim = size === 'sm' ? 'h-7 w-7 text-[11px]' : 'h-8 w-8 text-xs';

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((m, idx) => {
        const name = typeof m === 'string' ? m : m?.name || 'U';
        const color = typeof m === 'object' && m?.avatarColor ? m.avatarColor : '#7c3aed';
        const key = (typeof m === 'object' && (m._id || m.id)) || `${name}-${idx}`;
        return (
          <div
            key={key}
            title={name}
            className={`${dim} flex items-center justify-center rounded-full border-2 border-[var(--surface)] font-bold text-white shadow-xs`}
            style={{ backgroundColor: color }}
          >
            {typeof m === 'string' && m.length <= 3 ? m : getInitials(name)}
          </div>
        );
      })}
      {extra > 0 && (
        <div
          className={`${dim} flex items-center justify-center rounded-full border-2 border-[var(--surface)] bg-[var(--surface-2)] font-bold text-[var(--muted)]`}
        >
          +{extra}
        </div>
      )}
    </div>
  );
}
