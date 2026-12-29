import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Sun, Moon, Monitor } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { useProjects } from '../hooks/useProjects';
import { useMembers, useUpdateWorkspaceSettings } from '../hooks/useTeam';
import { ProgressBar } from '../components/ui/ProgressBar';
import { api } from '../lib/api';

const TABS = ['Account', 'Notifications', 'Appearance', 'Roles', 'Billing'];

const ROLE_COLS = [
  ['manageTeam', 'Manage team'],
  ['manageProjects', 'Projects'],
  ['createTasks', 'Create tasks'],
  ['fullEdit', 'Full edit'],
  ['billing', 'Billing'],
];

export function SettingsPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [tab, setTab] = useState(TABS.includes(initialTab) ? initialTab : 'Account');

  const { user, setUser, activeWorkspace } = useAuth();
  const { theme, setTheme } = useTheme();
  const { notify } = useToast();
  const { data: projects = [] } = useProjects();
  const { data: members = [] } = useMembers();
  const updateWsSettings = useUpdateWorkspaceSettings();

  const [wsName, setWsName] = useState(activeWorkspace?.name || '');
  const [roles, setRoles] = useState(activeWorkspace?.rolePermissions || []);

  useEffect(() => {
    setWsName(activeWorkspace?.name || '');
    setRoles(activeWorkspace?.rolePermissions || []);
  }, [activeWorkspace]);

  const prefs = user?.notifPrefs || { assignments: true, mentions: true, dueReminders: true };

  const handleNotifToggle = async (key) => {
    try {
      const res = await api.patch('/auth/me', {
        notifPrefs: { ...prefs, [key]: !prefs[key] },
      });
      setUser(res.data.data.user);
      notify('Notification preferences updated');
    } catch (err) {
      notify(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  const handleThemeSelect = async (mode) => {
    setTheme(mode);
    try {
      const res = await api.patch('/auth/me', { theme: mode });
      setUser(res.data.data.user);
    } catch {
      // Local theme already applied
    }
  };

  const handleRoleToggle = (roleIdx, key) => {
    const next = roles.map((r, i) => (i === roleIdx ? { ...r, [key]: !r[key] } : r));
    setRoles(next);
    updateWsSettings.mutate({ rolePermissions: next });
  };

  const projPct = Math.min(100, Math.round((projects.length / 5) * 100));
  const seatPct = Math.min(100, Math.round((members.length / 8) * 100));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-xs text-[var(--muted)]">
          Manage workspace preferences, appearance, role permissions, and billing.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 w-fit">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === t ? 'bg-[var(--accent)] text-white' : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Account' && (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4 max-w-xl">
          <h2 className="text-sm font-extrabold">Workspace details</h2>
          <div>
            <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">
              Workspace name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                className="flex-1 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => updateWsSettings.mutate({ name: wsName })}
                disabled={updateWsSettings.isPending}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'Notifications' && (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4 max-w-xl">
          <h2 className="text-sm font-extrabold">Notification preferences</h2>
          {[
            ['assignments', 'Task assignments', 'Get notified when work is assigned to you.'],
            ['mentions', 'Mentions & comments', 'Receive alerts when teammates comment on your tasks.'],
            ['dueReminders', 'Due-date reminders', 'Receive reminders 24h before task deadlines.'],
          ].map(([key, label, desc]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5"
            >
              <div>
                <div className="text-xs font-bold text-[var(--ink)]">{label}</div>
                <div className="text-[11px] text-[var(--muted)]">{desc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(prefs[key])}
                onChange={() => handleNotifToggle(key)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          ))}
        </div>
      )}

      {tab === 'Appearance' && (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4 max-w-2xl">
          <h2 className="text-sm font-extrabold">Theme &amp; appearance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              ['light', 'Light mode', 'Crisp daylight lavender', Sun],
              ['dark', 'Dark mode', 'Low-glare night studio', Moon],
              ['system', 'System mode', 'Matches OS setting', Monitor],
            ].map(([mode, title, sub, Icon]) => {
              const active = theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleThemeSelect(mode)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)]/8'
                      : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--accent)]/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                    {active && <Check className="h-4 w-4 text-[var(--accent)]" />}
                  </div>
                  <div className="mt-3 text-xs font-extrabold">{title}</div>
                  <div className="text-[11px] text-[var(--muted)]">{sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'Roles' && (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4 overflow-x-auto">
          <h2 className="text-sm font-extrabold">Roles &amp; permissions</h2>
          <table className="w-full text-left text-xs min-w-[560px]">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-2.5 pr-4 font-semibold">Role</th>
                {ROLE_COLS.map(([, label]) => (
                  <th key={label} className="px-3 py-2.5 text-center font-semibold">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {roles.map((r, rIdx) => (
                <tr key={r.role}>
                  <td className="py-3 pr-4 font-bold">{r.role}</td>
                  {ROLE_COLS.map(([key]) => (
                    <td key={key} className="px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(r[key])}
                        onChange={() => handleRoleToggle(rIdx, key)}
                        className="h-4 w-4 accent-[var(--accent)]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'Billing' && (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-5 max-w-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold">Plan &amp; usage</h2>
              <p className="text-xs text-[var(--muted)]">
                Current plan: <strong className="text-[var(--accent)]">{activeWorkspace?.plan || 'Free'}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateWsSettings.mutate({
                  plan: activeWorkspace?.plan === 'Pro' ? 'Free' : 'Pro',
                })
              }
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              {activeWorkspace?.plan === 'Pro' ? 'Switch to Free' : 'Upgrade to Pro'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold">Active projects</span>
                <span className="font-bold">
                  {projects.length} / 5 ({projPct}%)
                </span>
              </div>
              <ProgressBar value={projPct} />
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-semibold">Team seats</span>
                <span className="font-bold">
                  {members.length} / 8 ({seatPct}%)
                </span>
              </div>
              <ProgressBar value={seatPct} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
