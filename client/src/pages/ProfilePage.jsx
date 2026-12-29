import { useState } from 'react';
import { Clock, Trash2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDeleteTimeLog, useTimeLogs } from '../hooks/useTimeLogs';
import { api } from '../lib/api';
import { formatDueDate, formatShortDuration, getInitials } from '../lib/formatters';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const { notify } = useToast();
  const { data: timeLogs = [] } = useTimeLogs();
  const deleteTimeLog = useDeleteTimeLog();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    roleTitle: user?.roleTitle || '',
    location: user?.location || '',
    bio: user?.bio || '',
    availability: user?.availability || 'Free',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPw, setSavingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.patch('/auth/me', profile);
      setUser(res.data.data.user);
      notify('Profile updated');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      notify('New passwords do not match', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await api.patch('/auth/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      notify('Password updated successfully');
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update password', 'error');
    } finally {
      setSavingPw(false);
    }
  };

  const handleToggle2FA = async () => {
    try {
      const res = await api.patch('/auth/me', { twoFactor: !user?.twoFactor });
      setUser(res.data.data.user);
      notify(`Two-factor authentication ${res.data.data.user.twoFactor ? 'enabled' : 'disabled'}`);
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to update 2FA', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
          style={{ backgroundColor: user?.avatarColor || '#7c3aed' }}
        >
          {getInitials(user?.name)}
        </div>
        <div>
          <h1 className="text-xl font-extrabold">{user?.name}</h1>
          <p className="text-xs text-[var(--muted)]">
            {user?.roleTitle} · {user?.email}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-extrabold">Profile details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                Display name
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                Role title
              </label>
              <input
                type="text"
                value={profile.roleTitle}
                onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                Location
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                placeholder="City, Country"
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                Availability
              </label>
              <select
                value={profile.availability}
                onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              >
                <option value="Free">Free</option>
                <option value="Busy">Busy</option>
                <option value="Away">Away</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1">Bio</label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save profile'}
          </button>
        </form>

        {/* Security & Password */}
        <div className="space-y-6">
          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4"
          >
            <h2 className="text-sm font-extrabold">Change password</h2>
            <div>
              <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                Current password
              </label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, currentPassword: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                  New password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--muted)] mb-1">
                  Confirm new password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwords.confirmPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, confirmPassword: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingPw}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
            >
              {savingPw ? 'Updating...' : 'Update password'}
            </button>
          </form>

          <div className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              <div>
                <div className="text-xs font-extrabold">Two-factor authentication</div>
                <div className="text-[11px] text-[var(--muted)]">
                  Extra security layer on your FlowState account
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggle2FA}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                user?.twoFactor
                  ? 'bg-[var(--green)]/15 text-[var(--green)]'
                  : 'border border-[var(--line)] text-[var(--muted)]'
              }`}
            >
              {user?.twoFactor ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>
      </div>

      {/* Time Logs History */}
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-sm font-extrabold">Time log history</h2>
        </div>

        {timeLogs.length === 0 ? (
          <p className="text-xs text-[var(--muted)] py-4 text-center">
            No time entries logged yet. Start the sidebar Time Tracker on any task.
          </p>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {timeLogs.map((log) => (
              <div key={log._id} className="flex items-center justify-between gap-4 py-3 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-[var(--ink)] truncate">
                    {log.task?.ticketId} · {log.task?.title || 'Task'}
                  </div>
                  <div className="text-[var(--muted)]">
                    {log.project?.name || 'Project'} · {formatDueDate(log.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-extrabold text-[var(--accent)]">
                    {formatShortDuration(log.durationSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTimeLog.mutate(log._id)}
                    aria-label="Delete time log"
                    className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--red)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
