import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth as authApi } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(!!token);

  const applyAuth = useCallback(
    (data) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      return data;
    },
    [setToken, setUser]
  );

  const login = useCallback(
    async (email, password) => {
      const { data } = await authApi.login({ email, password });
      return applyAuth(data);
    },
    [applyAuth]
  );

  const register = useCallback(
    async (body) => {
      const { data } = await authApi.register(body);
      return applyAuth(data);
    },
    [applyAuth]
  );

  const loginWithGoogle = useCallback(
    async (idToken) => {
      const { data } = await authApi.googleLogin(idToken);
      return applyAuth(data);
    },
    [applyAuth]
  );

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const onLogout = () => logout();
    window.addEventListener('auth:logout', onLogout);
    return () => window.removeEventListener('auth:logout', onLogout);
  }, [logout]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    import('../lib/api').then(({ users }) =>
      users
        .me()
        .then((r) => setUser(r.data))
        .catch(() => logout())
        .finally(() => setLoading(false))
    );
  }, [token, logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
         loginWithGoogle,
        isSuperAdmin: user?.role === 'SUPER_ADMIN',
        isAgencyAdmin: user?.role === 'AGENCY_ADMIN',
        isCustomer: user?.role === 'CUSTOMER',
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
