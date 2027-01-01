import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Clock,
  Mail,
  Minus,
  Plus,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const GUIDES = [
  {
    id: 'kanban',
    icon: CheckSquare,
    title: 'Manage Kanban tasks',
    description: 'Drag cards across columns, cycle status, and track subtasks.',
    cta: 'Open Tasks →',
    to: '/tasks',
  },
  {
    id: 'timetracker',
    icon: Clock,
    title: 'Track session time',
    description: 'Start the sidebar stopwatch or log manual entries directly to Profile.',
    cta: 'View Time Logs →',
    to: '/profile',
  },
  {
    id: 'team',
    icon: Users,
    title: 'Team & permissions',
    description: 'Monitor workloads, toggle availability, and configure workspace roles.',
    cta: 'Open Settings →',
    to: '/settings',
  },
  {
    id: 'aura',
    icon: Sparkles,
    title: 'Ask Aura AI',
    description: 'Get instant answers on tasks due today, velocity, and blocked work.',
    cta: 'Chat with Aura →',
    to: '/',
  },
];

const FAQS = [
  {
    id: 'drag',
    q: 'How do I drag or advance tasks across columns?',
    a: 'Open the Tasks board, grab any task card, and drop it into To do, In progress, Review, or Done. You can also change status directly inside the Task Detail Drawer.',
  },
  {
    id: 'tracker',
    q: 'How does the live Time Tracker work?',
    a: 'Open any task drawer and click "Track This Task", or press Play directly in the sidebar TIME TRACKER widget. Press Stop to save the session to your Profile log.',
    cta: 'Ask Aura AI assistant →',
  },
  {
    id: 'theme',
    q: 'Can I switch between Light and Dark mode?',
    a: 'Yes! Click the Sun / Moon icon in the top navigation bar at any time, or choose Light, Dark, or System mode under Settings → Appearance.',
  },
  {
    id: 'roles',
    q: 'How do roles and permissions work?',
    a: 'Owners and Managers can invite members, update roles, and manage projects. Members can create and update tasks, while Viewers have read-only access.',
  },
];

export function HelpPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const [search, setSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState('tracker');

  const q = search.trim().toLowerCase();

  const filteredGuides = useMemo(() => {
    if (!q) return GUIDES;
    return GUIDES.filter(
      (g) => g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q)
    );
  }, [q]);

  const filteredFaqs = useMemo(() => {
    if (!q) return FAQS;
    return FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    );
  }, [q]);

  const handleContactSupport = () => {
    notify(`Support request ready — reach us at support@flowstate.app`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-[var(--ink)]">
            How can we help?
          </h1>
          <p className="mt-1.5 text-[13.5px] font-medium text-[var(--muted)]">
            Quick guides, searchable FAQs, and instant AI assistance.
          </p>
        </div>

        <button
          type="button"
          onClick={handleContactSupport}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
        >
          <Mail className="h-4 w-4" />
          Contact support
        </button>
      </div>

      {/* Full-width Pill Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search guides and FAQ..."
          className="w-full rounded-full border border-[var(--line)] bg-[var(--surface)] pl-11 pr-4 py-2.5 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--muted)] outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all"
        />
      </div>

      {/* 4 Guide Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredGuides.map((g) => {
          const Icon = g.icon;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => navigate(g.to)}
              className="group flex flex-col items-start justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-left shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:shadow-[var(--shadow)] cursor-pointer"
            >
              <div>
                <span className="mb-4 grid h-9 w-9 place-items-center rounded-[10px] bg-[var(--accent)]/15 text-[var(--accent)]">
                  <Icon className="h-4.5 w-4.5" strokeWidth={2} />
                </span>
                <h3 className="text-[14.5px] font-extrabold text-[var(--ink)]">{g.title}</h3>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--muted)]">
                  {g.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--accent)] transition-transform group-hover:translate-x-0.5">
                {g.cta}
              </span>
            </button>
          );
        })}
      </div>

      {/* Frequently Asked Questions */}
      <div className="space-y-3">
        <h2 className="text-[15.5px] font-extrabold text-[var(--ink)]">
          Frequently asked questions
        </h2>

        <div className="space-y-2.5">
          {filteredFaqs.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-[var(--surface)] transition-all duration-150 ${
                  isOpen
                    ? 'border-[var(--accent)]/55 shadow-xs'
                    : 'border-[var(--line)] hover:border-[var(--accent)]/35'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-[13.5px] font-bold text-[var(--ink)]">{item.q}</span>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors ${
                      isOpen
                        ? 'bg-[var(--accent)] text-white'
                        : 'border border-[var(--line)] bg-[var(--surface-2)]/60 text-[var(--muted)]'
                    }`}
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 text-[12.5px] leading-relaxed text-[var(--muted)]">
                    <p>{item.a}</p>
                    {item.cta && (
                      <button
                        type="button"
                        onClick={() => navigate('/')}
                        className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {item.cta}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Still need help? Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] px-6 py-5 shadow-xs">
        <div>
          <h3 className="text-[15px] font-extrabold text-[var(--ink)]">Still need help?</h3>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
            Ask Aura for instant workspace answers or send a note to our support team at{' '}
            {user?.email || 'support@flowstate.app'}.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-2)]/50 px-4 py-2 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]/40 hover:bg-[var(--surface-2)] transition cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            Ask Aura
          </button>
          <button
            type="button"
            onClick={handleContactSupport}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_rgba(139,92,246,0.32)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5" />
            Contact support
          </button>
        </div>
      </div>
    </div>
  );
}
