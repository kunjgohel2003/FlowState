import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, HelpCircle, Bell, LogOut } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';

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
  const navigate = useNavigate();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { activeWorkspace, setUser, logout } = useAuth();
  const title = ROUTE_TITLES[pathname] || 'Overview';

  const handleToggleTheme = async () => {
    const next = toggleTheme();
    try {
      const res = await api.patch('/auth/me', { theme: next });
      if (res.data?.data?.user) {
        setUser(res.data.data.user);
      }
    } catch {
      // Local theme already applied
    }
  };

  const handleWorkspaceClick = () => {
    if (pathname === '/') {
      window.location.reload();
    } else {
      navigate('/');
    }
  };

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

        <div className="flex items-baseline text-sm font-medium text-[var(--muted)]">
          <button
            type="button"
            onClick={handleWorkspaceClick}
            title={pathname === '/' ? 'Refresh Overview' : 'Go to Overview'}
            className="text-base font-extrabold text-[var(--ink)] hover:text-[var(--accent)] transition cursor-pointer"
          >
            {activeWorkspace?.name || 'Workspace'}
          </button>
          <span className="mx-2 opacity-50">/</span>
          <span className="text-sm font-semibold text-[var(--muted)]">{title}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleTheme}
          title="Toggle Light/Dark theme"
          aria-label="Toggle Light/Dark theme"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-2)] transition"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" strokeWidth={2.25} />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={2.25} />
          )}
        </button>

        <Link
          to="/help"
          title="Help & support"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-2)] transition"
        >
          <HelpCircle className="h-4 w-4" strokeWidth={2.25} />
        </Link>

        <Link
          to="/notifications"
          title="Notifications"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-2)] transition"
        >
          <Bell className="h-4 w-4" strokeWidth={2.25} />
        </Link>

        <button
          type="button"
          onClick={logout}
          title="Sign out"
          aria-label="Sign out"
          className="flex h-9 items-center gap-1.5 rounded-xl border border-[var(--line)] px-3 text-xs font-bold text-[var(--ink)] hover:bg-[var(--surface-2)] hover:text-[var(--red)] transition"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={2.25} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

