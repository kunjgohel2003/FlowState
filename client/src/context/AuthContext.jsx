import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAccessToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateSession = useCallback(async () => {
    try {
      const refreshRes = await api.post('/auth/refresh');
      const token = refreshRes.data?.data?.accessToken;
      if (token) {
        setAccessToken(token);
        const meRes = await api.get('/auth/me');
        const userData = meRes.data?.data?.user;
        const wsList = meRes.data?.data?.workspaces || [];
        setUser(userData);
        setWorkspaces(wsList);
        setActiveWorkspace(wsList[0] || null);
      }
    } catch {
      setAccessToken(null);
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspace(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    const { user: u, workspaces: ws, accessToken } = res.data.data;
    setAccessToken(accessToken);
    setUser(u);
    setWorkspaces(ws || []);
    setActiveWorkspace(ws?.[0] || null);
    return u;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { user: u, workspaces: ws, accessToken } = res.data.data;
    setAccessToken(accessToken);
    setUser(u);
    setWorkspaces(ws || []);
    setActiveWorkspace(ws?.[0] || null);
    return u;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspace(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        workspaces,
        setWorkspaces,
        activeWorkspace,
        setActiveWorkspace,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

