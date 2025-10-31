import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react';

import { apiClient } from '@/lib/api-client';
import type { User } from '@/types/api';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (input: { email: string; password: string }) => Promise<void>;
  register: (input: { fullName: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<boolean>;
  forgotPassword: (input: { email: string }) => Promise<void>;
  resetPassword: (input: { token: string; password: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setLoading] = useState(true);

  const fetchMe = useCallback(async () => {
    try {
      const response = await apiClient.get<{ user: User }>('/auth/me');
      setUser(response.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const login = useCallback(async ({ email, password }: { email: string; password: string }) => {
    const response = await apiClient.post<{ user: User }>('/auth/login', { email, password });
    setUser(response.user);
  }, []);

  const register = useCallback(
    async ({ fullName, email, password }: { fullName: string; email: string; password: string }) => {
      const response = await apiClient.post<{ user: User }>('/auth/register', {
        fullName,
        email,
        password
      });
      setUser(response.user);
    },
    []
  );

  const logout = useCallback(async () => {
    await apiClient.post('/auth/logout');
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const response = await apiClient.post<{ user: User }>('/auth/refresh');
      setUser(response.user);
      return true;
    } catch {
      setUser(null);
      return false;
    }
  }, []);

  const forgotPassword = useCallback(async ({ email }: { email: string }) => {
    await apiClient.post('/auth/forgot-password', { email });
  }, []);

  const resetPassword = useCallback(async ({ token, password }: { token: string; password: string }) => {
    await apiClient.post('/auth/reset-password', { token, password });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      login,
      register,
      logout,
      refresh,
      forgotPassword,
      resetPassword
    }),
    [user, isLoading, login, register, logout, refresh, forgotPassword, resetPassword]
  );

  useEffect(() => {
    apiClient.setUnauthorizedHandler(async () => {
      if (isLoading) return false;
      return refresh();
    });
  }, [refresh, isLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
