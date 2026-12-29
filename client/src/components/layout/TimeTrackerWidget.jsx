import { Play, Pause, Square } from 'lucide-react';
import { useTimeTracker } from '../../context/TimeTrackerContext';
import { formatDuration } from '../../lib/formatters';

export function TimeTrackerWidget() {
  const { activeTask, running, elapsedSec, toggle, stopAndSave } = useTimeTracker();

  return (
    <div
      className="w-full shrink-0 rounded-[11px] border border-[#a78bfa]/22 p-2.5 text-[#f5f3ff]"
      style={{
        background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.12), rgba(29, 24, 48, 0.96))',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold tracking-[0.7px] text-[#c4b5fd]">TIME TRACKER</span>
        <span
          className={`rounded-full px-2 py-0.5 text-[9px] font-bold tracking-[0.5px] ${
            running
              ? 'bg-emerald-500/20 text-[#34d399]'
              : 'bg-[#2b2347] text-[#b7aed4]'
          }`}
        >
          {running ? 'RUNNING' : 'PAUSED'}
        </span>
      </div>

      <div className="mt-1 truncate text-[13px] font-bold text-white">
        {activeTask ? activeTask.title : 'No task selected'}
      </div>
      <div className="truncate text-[11px] text-[#b7aed4]">
        {activeTask
          ? `${activeTask.project?.name || 'Project'} · ${activeTask.ticketId || ''}`
          : 'Click Track on any task'}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[16px] font-extrabold tracking-tight tabular-nums text-white">
          {formatDuration(elapsedSec)}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggle}
            title={running ? 'Pause timer' : 'Start timer'}
            aria-label="Start or pause timer"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#7c3aed] text-white shadow-[0_3px_10px_rgba(124,58,237,0.4)] hover:bg-[#8b5cf6] hover:scale-105 transition duration-150"
          >
            {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={stopAndSave}
            disabled={!activeTask}
            title="Save & Stop"
            aria-label="Log and reset timer"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#3a3159] bg-[#261f3d] text-[#ede9fe] hover:bg-[#352c54] hover:scale-105 disabled:opacity-40 disabled:hover:scale-100 transition duration-150"
          >
            <Square className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
