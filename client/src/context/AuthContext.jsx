import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI, clearStoredToken, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [activitySummary, setActivitySummary] = useState({ urlCount: 0, emailCount: 0, quizCount: 0 });
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await authAPI.me();
      setUser(data.user);
      if (data.activitySummary) setActivitySummary(data.activitySummary);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();

    const handleExpired = () => {
      setUser(null);
    };

    window.addEventListener('auth:expired', handleExpired);
    return () => window.removeEventListener('auth:expired', handleExpired);
  }, [loadCurrentUser]);

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  };

  const login = async (payload) => {
    const { data } = await authAPI.login(payload);
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await authAPI.logout();
      }
    } catch {
      // Ignore network errors on logout and clear local session anyway
    } finally {
      clearStoredToken();
      setUser(null);
      setActivitySummary({ urlCount: 0, emailCount: 0, quizCount: 0 });
    }
  };

  const updateProfile = async (payload) => {
    const { data } = await authAPI.updateProfile(payload);
    setUser(data.user);
    return data;
  };

  const changePassword = async (payload) => {
    const { data } = await authAPI.changePassword(payload);
    if (data.token) setStoredToken(data.token);
    if (data.user) setUser(data.user);
    return data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activitySummary,
        loading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        refreshUser: loadCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
};
