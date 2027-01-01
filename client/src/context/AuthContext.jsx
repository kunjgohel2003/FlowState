import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, refreshAccessToken, setAccessToken } from '../lib/api';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { setTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateSession = useCallback(async () => {
    try {
      const token = await refreshAccessToken();
      if (token) {
        const meRes = await api.get('/auth/me');
        const userData = meRes.data?.data?.user;
        const wsList = meRes.data?.data?.workspaces || [];
        setUser(userData);
        setWorkspaces(wsList);
        setActiveWorkspace(wsList[0] || null);
        if (userData?.theme) {
          setTheme(userData.theme);
        }
      }
    } catch {
      setAccessToken(null);
      setUser(null);
      setWorkspaces([]);
      setActiveWorkspace(null);
    } finally {
      setLoading(false);
    }
  }, [setTheme]);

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
    setTheme(u?.theme || 'system');
    return u;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { user: u, workspaces: ws, accessToken } = res.data.data;
    setAccessToken(accessToken);
    setUser(u);
    setWorkspaces(ws || []);
    setActiveWorkspace(ws?.[0] || null);
    setTheme(u?.theme || 'system');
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
