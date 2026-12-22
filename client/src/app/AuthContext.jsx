import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCurrentAdmin, loginAdmin, logoutAdmin } from '../services/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async (signal) => {
    try {
      const current = await getCurrentAdmin({ signal });
      setAdmin(current ? { id: current.id, email: current.email, role: current.role } : null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    checkSession(controller.signal);
    return () => controller.abort();
  }, [checkSession]);

  const login = useCallback(async (credentials) => {
    const authenticated = await loginAdmin(credentials);
    if (authenticated) {
      setAdmin({
        id: authenticated.id,
        email: authenticated.email,
        role: authenticated.role,
      });
    }
    return authenticated;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAdmin();
    } finally {
      setAdmin(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
        refreshSession: () => checkSession(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
