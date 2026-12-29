import { HelpCircle, Keyboard, BookOpen, ShieldCheck } from 'lucide-react';

const FAQS = [
  {
    q: 'How do I track time on a task?',
    a: 'Click the Play (Track) button on any Kanban card, list row, or inside the Task Detail Drawer. Click Save & Stop in the sidebar Time Tracker to log the session.',
  },
  {
    q: 'How are ticket IDs generated?',
    a: 'FlowState automatically assigns sequential ticket IDs (FS-101, FS-102, ...) per workspace when you create a new task.',
  },
  {
    q: 'How do workspace roles work?',
    a: 'Owners and Managers can invite members, update roles, and manage projects. Members can create and update tasks, while Viewers have read-only access.',
  },
];

export function HelpPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Help &amp; support</h1>
        <p className="text-xs text-[var(--muted)]">
          Quick guides, workspace tips, and frequently asked questions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
          <BookOpen className="h-5 w-5 text-[var(--accent)] mb-3" />
          <h3 className="text-sm font-extrabold">Getting started</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Create a project, add tasks to your Kanban board, and invite teammates from the Team page.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
          <Keyboard className="h-5 w-5 text-[var(--accent)] mb-3" />
          <h3 className="text-sm font-extrabold">Board &amp; drawer shortcuts</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Drag cards across columns to update status, or press Escape to close any open modal.
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-xs">
          <ShieldCheck className="h-5 w-5 text-[var(--accent)] mb-3" />
          <h3 className="text-sm font-extrabold">Security &amp; RBAC</h3>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Configure role permissions in Settings → Roles and manage your password in Profile.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-sm font-extrabold">Frequently asked questions</h2>
        </div>
        <div className="divide-y divide-[var(--line)]">
          {FAQS.map((item) => (
            <div key={item.q} className="py-3.5 first:pt-0 last:pb-0">
              <h3 className="text-xs font-extrabold text-[var(--ink)]">{item.q}</h3>
              <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
