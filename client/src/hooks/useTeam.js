import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useMembers() {
  const { activeWorkspace } = useAuth();
  const wsId = activeWorkspace?._id;

  return useQuery({
    queryKey: ['members', wsId],
    enabled: Boolean(wsId),
    queryFn: async () => {
      const res = await api.get(`/workspaces/${wsId}/members`);
      return res.data.data;
    },
  });
}

export function useInviteMember() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.post(`/workspaces/${wsId}/members`, payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', wsId] });
      notify('Member added to workspace');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to invite member', 'error');
    },
  });
}

export function useUpdateMemberRole() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async ({ userId, permission }) => {
      const res = await api.patch(`/workspaces/${wsId}/members/${userId}`, { permission });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', wsId] });
      notify('Member role updated');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to update role', 'error');
    },
  });
}

export function useRemoveMember() {
  const { activeWorkspace } = useAuth();
  const { notify } = useToast();
  const queryClient = useQueryClient();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (userId) => {
      await api.delete(`/workspaces/${wsId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', wsId] });
      notify('Member removed');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to remove member', 'error');
    },
  });
}

export function useUpdateWorkspaceSettings() {
  const { activeWorkspace, setActiveWorkspace } = useAuth();
  const { notify } = useToast();
  const wsId = activeWorkspace?._id;

  return useMutation({
    mutationFn: async (payload) => {
      const res = await api.patch(`/workspaces/${wsId}/settings`, payload);
      return res.data.data;
    },
    onSuccess: (updated) => {
      setActiveWorkspace(updated);
      notify('Workspace settings saved');
    },
    onError: (err) => {
      notify(err.response?.data?.message || 'Failed to update workspace', 'error');
    },
  });
}
