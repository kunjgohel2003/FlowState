import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Calendar,
  Users,
  Bell,
  HelpCircle,
  User,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../lib/formatters';
import { TimeTrackerWidget } from './TimeTrackerWidget';

const NAV_ITEMS = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Projects', path: '/projects', icon: FolderKanban },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Calendar', path: '/calendar', icon: Calendar },
  { label: 'Team', path: '/team', icon: Users },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'Help & support', path: '/help', icon: HelpCircle },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { pathname } = useLocation();
  const { user, activeWorkspace } = useAuth();

  const content = (
    <div className="flex h-full flex-col gap-3.5 p-4">
      <div className="flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white font-extrabold shadow-sm">
            FS
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-wide">FLOWSTATE</div>
              <div className="text-[10px] font-semibold tracking-widest text-[var(--muted)]">
                FLOW · FOCUS · FORWARD
              </div>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--muted)]"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <Link
        to="/projects?new=1"
        onClick={() => setMobileOpen(false)}
        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
      >
        <Plus className="h-4 w-4 shrink-0" />
        {!collapsed && <span>New project</span>}
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                active
                  ? 'bg-[var(--surface-2)] text-[var(--accent)] font-semibold'
                  : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {!collapsed && <TimeTrackerWidget />}

      {!collapsed && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3 text-xs">
          <div className="font-bold tracking-wider text-[var(--accent)]">
            {(activeWorkspace?.plan || 'Free').toUpperCase()} PLAN
          </div>
          <div className="mt-0.5 font-semibold text-[var(--ink)]">Keep your work flowing</div>
          <Link
            to="/settings?tab=Billing"
            className="mt-1.5 inline-block font-semibold text-[var(--accent)] hover:underline"
          >
            Explore plans →
          </Link>
        </div>
      )}

      <Link
        to="/profile"
        onClick={() => setMobileOpen(false)}
        className="flex items-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-2 hover:bg-[var(--surface-2)] transition"
      >
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: user?.avatarColor || 'var(--accent)' }}
        >
          {getInitials(user?.name)}
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-[var(--ink)]">{user?.name || 'User'}</div>
            <div className="truncate text-[11px] text-[var(--muted)]">
              {user?.roleTitle || 'Team Member'}
            </div>
          </div>
        )}
      </Link>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 border-r border-[var(--line)] bg-[var(--surface)] transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[252px]'
        }`}
      >
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[264px] bg-[var(--surface)] border-r border-[var(--line)] shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
