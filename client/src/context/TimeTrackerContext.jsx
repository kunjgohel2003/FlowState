import { createContext, useContext, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const TimeTrackerContext = createContext(null);

export function TimeTrackerProvider({ children }) {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();

  const [activeTask, setActiveTask] = useState(null);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const startTask = (task) => {
    setActiveTask(task);
    setElapsedSec(0);
    setRunning(true);
    notify(`Tracking time for ${task.ticketId || task.title}`, 'info');
  };

  const toggle = () => {
    if (!activeTask) {
      notify('Select a task first to start tracking time', 'info');
      return;
    }
    setRunning((r) => !r);
  };

  const stopAndSave = async () => {
    if (!activeTask || !activeWorkspace?._id) return;
    const duration = Math.max(1, elapsedSec);
    setRunning(false);
    try {
      await api.post(`/workspaces/${activeWorkspace._id}/timelogs`, {
        taskId: activeTask._id,
        projectId: activeTask.project?._id || activeTask.project,
        durationSec: duration,
      });
      queryClient.invalidateQueries({ queryKey: ['timelogs', activeWorkspace._id] });
      notify(`Logged session for ${activeTask.ticketId || activeTask.title}`);
      setElapsedSec(0);
      setActiveTask(null);
    } catch (err) {
      notify(err.response?.data?.message || 'Failed to save time log', 'error');
    }
  };

  return (
    <TimeTrackerContext.Provider
      value={{ activeTask, running, elapsedSec, startTask, toggle, stopAndSave }}
    >
      {children}
    </TimeTrackerContext.Provider>
  );
}

export function useTimeTracker() {
  const ctx = useContext(TimeTrackerContext);
  if (!ctx) throw new Error('useTimeTracker must be used within TimeTrackerProvider');
  return ctx;
}

