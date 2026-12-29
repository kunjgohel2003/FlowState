import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, HelpCircle, Bell, LogOut } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const ROUTE_TITLES = {
  '/': 'Overview',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/calendar': 'Calendar',
  '/team': 'Team',
  '/notifications': 'Notifications',
  '/help': 'Help & support',
  '/profile': 'Profile',
  '/settings': 'Settings',
};

export function Header({ onOpenMobileMenu }) {
  const { pathname } = useLocation();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { activeWorkspace, logout } = useAuth();
  const title = ROUTE_TITLES[pathname] || 'Overview';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]/90 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-2)]"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="text-sm font-medium text-[var(--muted)]">
          <span>{activeWorkspace?.name || 'Workspace'}</span>
          <span className="mx-2 opacity-50">/</span>
          <span className="font-bold text-[var(--ink)]">{title}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          title="Toggle Light/Dark theme"
          aria-label="Toggle Light/Dark theme"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition"
        >
          {resolvedTheme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <Link
          to="/help"
          title="Help & support"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition"
        >
          <HelpCircle className="h-4 w-4" />
        </Link>

        <Link
          to="/notifications"
          title="Notifications"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--ink)] transition"
        >
          <Bell className="h-4 w-4" />
        </Link>

        <button
          type="button"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="flex h-9 items-center gap-1.5 rounded-xl border border-[var(--line)] px-3 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--red)] transition"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

