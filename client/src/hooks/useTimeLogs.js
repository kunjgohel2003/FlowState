import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useTimeLogs() {
  const { activeWorkspace } = useAuth();
  const wsId = activeWorkspace?._id;

  return useQuery({
    queryKey: ['timelogs', wsId],
    enabled: Boolean(wsId),
    queryFn: async () => {
      const res = await api.get(`/workspaces/${wsId}/timelogs`);
      return res.data.data;
    },
  });
}

export function useDeleteTimeLog() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (logId) => {
      await api.delete(`/workspaces/${wsId}/timelogs/${logId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['timelogs', wsId] });
      notify('Time entry deleted');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to delete time entry', 'error');
    },
  });
}
