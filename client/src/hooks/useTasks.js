import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useTasks(filters = {}) {
  const { activeWorkspace } = useAuth();
  const wsId = activeWorkspace?._id;

  return useQuery({
    queryKey: ['tasks', wsId, filters],
    enabled: Boolean(wsId),
    queryFn: async () => {
      const res = await api.get(`/workspaces/${wsId}/tasks`, { params: filters });
      return res.data.data;
    },
  });
}

export function useCreateTask() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.post(`/workspaces/${wsId}/tasks`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', wsId] });
      queryClient.invalidateQueries({ queryKey: ['projects', wsId] });
      queryClient.invalidateQueries({ queryKey: ['members', wsId] });
      notify('Task created');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to create task', 'error');
    },
  });
}

export function useUpdateTask() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async ({ taskId, ...payload }) => {
      const res = await api.patch(`/workspaces/${wsId}/tasks/${taskId}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', wsId] });
      queryClient.invalidateQueries({ queryKey: ['projects', wsId] });
      queryClient.invalidateQueries({ queryKey: ['members', wsId] });
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to update task', 'error');
    },
  });
}

export function useDeleteTask() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (taskId) => {
      await api.delete(`/workspaces/${wsId}/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', wsId] });
      queryClient.invalidateQueries({ queryKey: ['projects', wsId] });
      queryClient.invalidateQueries({ queryKey: ['members', wsId] });
      notify('Task deleted');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to delete task', 'error');
    },
  });
}

export function useAddComment() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async ({ taskId, text }) => {
      const res = await api.post(`/workspaces/${wsId}/tasks/${taskId}/comments`, { text });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', wsId] });
      notify('Comment added');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to add comment', 'error');
    },
  });
}
