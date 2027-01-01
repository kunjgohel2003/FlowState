import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useNotifications(type) {
  const { activeWorkspace } = useAuth();
  const wsId = activeWorkspace?._id;

  return useQuery({
    queryKey: ['notifications', wsId, type || 'All'],
    enabled: Boolean(wsId),
    queryFn: async () => {
      const params = type && type !== 'All' ? { type } : {};
      const res = await api.get(`/workspaces/${wsId}/notifications`, { params });
      return res.data.data;
    },
  });
}

export function useMarkNotificationRead() {
  const { activeWorkspace } = useAuth();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (arg) => {
      const notificationId = typeof arg === 'string' ? arg : arg.notificationId;
      const read = typeof arg === 'object' && typeof arg.read === 'boolean' ? arg.read : true;
      await api.patch(`/workspaces/${wsId}/notifications/${notificationId}/read`, { read });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', wsId] });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async () => {
      await api.patch(`/workspaces/${wsId}/notifications/read-all`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', wsId] });
      notify('All notifications marked as read');
    },
  });
}

export function useClearReadNotifications() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async () => {
      await api.delete(`/workspaces/${wsId}/notifications/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications', wsId] });
      notify('Read notifications cleared');
    },
  });
}
