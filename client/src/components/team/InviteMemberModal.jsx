import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useInviteMember } from '../../hooks/useTeam';

export function InviteMemberModal({ open, onClose }) {
  const inviteMember = useInviteMember();
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('Member');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await inviteMember.mutateAsync({ email, permission });
    setEmail('');
    setPermission('Member');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite team member"
      subtitle="Add a registered FlowState user to this workspace by email."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
            Email address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="teammate@company.com"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
            Workspace role
          </label>
          <select
            value={permission}
            onChange={(e) => setPermission(e.target.value)}
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
          >
            <option value="Manager">Manager</option>
            <option value="Member">Member</option>
            <option value="Viewer">Viewer</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={inviteMember.isPending}
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
          >
            {inviteMember.isPending ? 'Inviting...' : 'Send invite'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
