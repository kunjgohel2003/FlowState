import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useProjects(filters = {}) {
  const { activeWorkspace } = useAuth();
  const wsId = activeWorkspace?._id;

  return useQuery({
    queryKey: ['projects', wsId, filters],
    enabled: Boolean(wsId),
    queryFn: async () => {
      const res = await api.get(`/workspaces/${wsId}/projects`, { params: filters });
      return res.data.data;
    },
  });
}

export function useCreateProject() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.post(`/workspaces/${wsId}/projects`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', wsId] });
      notify('Project created');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to create project', 'error');
    },
  });
}

export function useUpdateProject() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async ({ projectId, ...payload }) => {
      const res = await api.patch(`/workspaces/${wsId}/projects/${projectId}`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', wsId] });
      notify('Project updated');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to update project', 'error');
    },
  });
}

export function useDeleteProject() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (projectId) => {
      await api.delete(`/workspaces/${wsId}/projects/${projectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', wsId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', wsId] });
      notify('Project deleted');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to delete project', 'error');
    },
  });
}
