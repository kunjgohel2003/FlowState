import { Play, Pause, Square } from 'lucide-react';
import { useTimeTracker } from '../../context/TimeTrackerContext';
import { formatDuration } from '../../lib/formatters';

export function TimeTrackerWidget() {
  const { activeTask, running, elapsedSec, toggle, stopAndSave } = useTimeTracker();

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
      <div className="flex items-center justify-between text-[10px] font-bold tracking-wider">
        <span className="text-[var(--muted)]">TIME TRACKER</span>
        <span className={running ? 'text-[var(--green)]' : 'text-[var(--muted)]'}>
          {running ? 'RUNNING' : 'PAUSED'}
        </span>
      </div>

      <div className="mt-1.5 truncate text-xs font-bold text-[var(--ink)]">
        {activeTask ? activeTask.title : 'No task selected'}
      </div>
      <div className="truncate text-[11px] text-[var(--muted)]">
        {activeTask
          ? `${activeTask.project?.name || 'Project'} · ${activeTask.ticketId || ''}`
          : 'Click Track on any task'}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold tracking-tight tabular-nums text-[var(--ink)]">
          {formatDuration(elapsedSec)}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggle}
            title={running ? 'Pause timer' : 'Start timer'}
            aria-label="Start or pause timer"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent)] text-white hover:opacity-95 transition"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={stopAndSave}
            disabled={!activeTask}
            title="Save & Stop"
            aria-label="Log and reset timer"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-3)] disabled:opacity-40 transition"
          >
            <Square className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
