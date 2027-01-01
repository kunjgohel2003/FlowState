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
  ArrowRight,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../hooks/useProjects';
import { useNotifications } from '../../hooks/useNotifications';
import { getInitials } from '../../lib/formatters';
import { TimeTrackerWidget } from './TimeTrackerWidget';

const WORKSPACE_NAV = [
  { label: 'Overview', path: '/', icon: LayoutDashboard },
  { label: 'Projects', path: '/projects', icon: FolderKanban },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Calendar', path: '/calendar', icon: Calendar },
  { label: 'Team', path: '/team', icon: Users },
];

const ACCOUNT_NAV = [
  { label: 'Notifications', path: '/notifications', icon: Bell, showBadge: true },
  { label: 'Help & support', path: '/help', icon: HelpCircle },
  { label: 'Profile', path: '/profile', icon: User },
  { label: 'Settings', path: '/settings', icon: Settings },
];

function BrandLogo({ collapsed }) {
  return (
    <span
      className={`inline-grid place-items-center overflow-hidden rounded-lg border border-[#a78bfa]/30 bg-[#0f1020] shadow-[0_2px_8px_rgba(124,58,237,0.28)] shrink-0 ${
        collapsed ? 'h-8 w-8' : 'h-[30px] w-[30px]'
      }`}
    >
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <defs>
          <linearGradient id="sb-fs-wave" x1="6" y1="44" x2="54" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6d28d9" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
          <linearGradient id="sb-fs-glow" x1="18" y1="42" x2="56" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path
          d="M5 36 C9 36, 11 23, 15 23 C19 23, 20 45, 24 45 C28 45, 29 19, 34 19 C39 19, 39 45, 45 45 C50 45, 51 35, 44 29 L38 25"
          stroke="url(#sb-fs-wave)"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.5"
        />
        <path
          d="M5 36 C9 36, 11 23, 15 23 C19 23, 20 45, 24 45 C28 45, 29 19, 34 19 C38 19, 37 32, 34 35 C37 35, 44 28, 51 17"
          stroke="url(#sb-fs-wave)"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8 36 C11 36, 13 26, 15.5 26 C18 26, 20.5 42, 23.8 42 C27.2 42, 29.5 22.5, 33.8 22.5 C36.5 22.5, 36.2 33, 33.5 35.5 C38 34, 44 27, 50 18"
          stroke="url(#sb-fs-glow)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="33.5" cy="35" r="3.4" fill="#f5f3ff" />
        <circle cx="33.5" cy="35" r="6" fill="#a78bfa" fillOpacity="0.3" />
        <path
          d="M40 14 L57 9 L53 26 Z"
          fill="url(#sb-fs-wave)"
          stroke="#c4b5fd"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M46.5 16.5 L49.5 19.2 L54.2 13.8"
          stroke="#ffffff"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { pathname } = useLocation();
  const { user, activeWorkspace } = useAuth();
  const { data: projects = [] } = useProjects();
  const { data: notifications = [] } = useNotifications('All');

  const unreadCount = notifications.filter((n) => !n.read).length;
  const plan = (activeWorkspace?.plan || 'Free').toUpperCase();
  const projCount = projects.length;
  const meterPct = Math.min(100, Math.round((projCount / 5) * 100));

  const renderLink = (item, isCollapsed) => {
    const Icon = item.icon;
    const active = pathname === item.path;
    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={() => setMobileOpen(false)}
        title={isCollapsed ? item.label : undefined}
        className={`relative flex items-center rounded-[8px] text-[13.5px] ${
          isCollapsed ? 'justify-center py-2.5 px-0' : 'gap-2.5 px-2.5 py-1'
        } ${
          active
            ? 'bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] text-white font-bold shadow-[0_4px_12px_rgba(124,58,237,0.34)]'
            : 'text-[#b4aec9] font-semibold hover:bg-[#a78bfa]/12 hover:text-white'
        }`}
      >
        <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-[#8b83ab]'}`} />
        {!isCollapsed && <span className="truncate flex-1">{item.label}</span>}
        {item.showBadge && unreadCount > 0 && (
          <span
            className={`rounded-full bg-[#7c3aed] text-[10px] font-bold text-white ${
              isCollapsed ? 'absolute top-1 right-2 px-1.5 py-0' : 'px-2 py-0.5'
            }`}
          >
            {unreadCount}
          </span>
        )}
      </Link>
    );
  };

  const renderContent = (isCollapsed, isMobile = false) => (
    <div
      className={`flex h-full flex-col justify-between overflow-hidden text-[#f5f3ff] ${
        isCollapsed ? 'items-center px-3 py-3 gap-2' : 'px-3 py-2.5 gap-1.5'
      }`}
      style={{ background: 'linear-gradient(180deg, #171226 0%, #120e1f 100%)' }}
    >
      {/* Top Brand & Collapse */}
      <div
        className={`flex w-full border-b border-[#a78bfa]/10 ${
          isCollapsed
            ? 'flex-col items-center gap-2 pb-2.5'
            : 'items-center justify-between gap-2 pb-2'
        }`}
      >
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 min-w-0"
        >
          <BrandLogo collapsed={isCollapsed} />
          {!isCollapsed && (
            <div className="leading-tight min-w-0">
              <div className="text-[15px] font-extrabold tracking-[0.9px] text-white">FLOWSTATE</div>
              <div className="text-[7.5px] font-bold tracking-[0.75px] text-[#a69ec4]">
                FLOW · FOCUS · FORWARD
              </div>
            </div>
          )}
        </Link>

        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] border border-[#322a50] bg-[#211c36] p-[1px] text-[#ddd6fe] hover:bg-[#2c2547] hover:text-white"
            aria-label="Toggle sidebar"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-7 w-7" />
            ) : (
              <PanelLeftClose className="h-6 w-6" />
            )}
          </button>
        )}

        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[7px] border border-[#322a50] bg-[#211c36] p-[2px] text-[#ddd6fe] hover:text-white"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* New Project CTA */}
      <Link
        to="/projects?new=1"
        onClick={() => setMobileOpen(false)}
        title="New project"
        className={`flex shrink-0 items-center rounded-lg border border-white/15 bg-gradient-to-br from-[#7c3aed] to-[#6d28d9] text-[13px] font-bold text-white shadow-[0_6px_16px_rgba(124,58,237,0.34)] hover:brightness-105 ${
          isCollapsed ? 'w-11 h-9 justify-center px-0' : 'w-full justify-start gap-2 px-3 py-1.5'
        }`}
      >
        <Plus className="h-4 w-4 shrink-0" />
        {!isCollapsed && <span>New project</span>}
      </Link>

      {/* Navigation */}
      <nav className="w-full flex-1 flex flex-col justify-start gap-1 overflow-hidden">
        {!isCollapsed && (
          <div className="px-2.5 pt-0.5 text-[9px] font-extrabold uppercase tracking-[0.8px] text-[#797199]">
            Workspace
          </div>
        )}
        {WORKSPACE_NAV.map((item) => renderLink(item, isCollapsed))}

        {!isCollapsed && (
          <div className="px-2.5 pt-1.5 text-[9px] font-extrabold uppercase tracking-[0.8px] text-[#797199]">
            Account
          </div>
        )}
        {ACCOUNT_NAV.map((item) => renderLink(item, isCollapsed))}
      </nav>

      {/* Bottom Widgets */}
      <div className={`flex flex-col gap-1.5 shrink-0 ${isCollapsed ? 'items-center' : 'w-full'}`}>
        {!isCollapsed && <TimeTrackerWidget />}

        {!isCollapsed && (
          <div
            className="w-full rounded-[11px] border border-[#a78bfa]/22 p-2.5 text-[#b7aed4] space-y-0.5"
            style={{
              background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.16), rgba(29, 24, 48, 0.96))',
            }}
          >
            <div className="text-[10px] font-bold tracking-[0.7px] text-[#c4b5fd]">{plan} PLAN</div>
            <div className="text-[13px] font-bold text-white">Keep your work flowing</div>
            <div className="text-[11px] italic">{projCount} of 5 projects used</div>
            <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#2f274a] my-1.5">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${meterPct}%`,
                  background: 'linear-gradient(90deg, #7c3aed, #a78bfa)',
                }}
              />
            </div>
            <Link
              to="/settings?tab=Billing"
              onClick={() => setMobileOpen(false)}
              className="group inline-flex items-center gap-1 text-xs font-semibold text-[#ede9fe] hover:text-white transition-colors duration-150"
            >
              Explore plans{' '}
              <ArrowRight className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
        )}

        {/* User Profile */}
        <Link
          to="/profile"
          onClick={() => setMobileOpen(false)}
          title={isCollapsed ? user?.name || 'Profile' : undefined}
          className={`flex items-center border-t border-[#a78bfa]/10 pt-2 hover:opacity-90 ${
            isCollapsed ? 'justify-center' : 'w-full gap-2.5 px-1'
          }`}
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: user?.avatarColor || '#7c3aed' }}
          >
            {getInitials(user?.name)}
          </div>
          {!isCollapsed && (
            <>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-bold capitalize text-white">
                  {user?.name || 'User'}
                </div>
                <div className="truncate text-[11px] text-[#b4aec9]">
                  {user?.roleTitle || 'Team Member'}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#9d94bd]" />
            </>
          )}
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-40 border-r border-[#282142] ${
          collapsed ? 'w-[74px]' : 'w-[232px]'
        }`}
      >
        {renderContent(collapsed, false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[248px] border-r border-[#282142] shadow-2xl">
            {renderContent(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
