import { Moon, Sun } from 'lucide-react';
import { useTheme } from './context/ThemeContext';
import { useToast } from './context/ToastContext';

export default function App() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { notify } = useToast();

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] text-[var(--ink)] p-6">
      <div className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center shadow-[var(--shadow)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-white text-lg font-extrabold">
          FS
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight">FLOWSTATE</h1>
        <p className="mt-1 text-xs font-semibold tracking-widest text-[var(--muted)]">
          FLOW · FOCUS · FORWARD
        </p>
        <p className="mt-4 text-sm text-[var(--muted)]">
          API client, Theme, Toast, Auth, and TimeTracker contexts are wired and live.
        </p>
        <div className="mt-5 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-xs font-semibold hover:opacity-90"
          >
            {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            Toggle {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button
            type="button"
            onClick={() => notify('Toast notifications are working!')}
            className="inline-flex items-center rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            Test Toast
          </button>
        </div>
      </div>
    </div>
  );
}
