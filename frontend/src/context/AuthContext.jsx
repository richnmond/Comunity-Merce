import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const accessToken = sessionStorage.getItem('comunity_access_token');
    if (!accessToken) {
      setLoading(false);
      return;
    }

    Promise.all([api.get('/auth/me'), api.get('/users/permissions')])
      .then(([userResponse, permissionsResponse]) => setUser({ ...userResponse.data.data.user, permissions: permissionsResponse.data.data.permissions }))
      .catch(() => {
        sessionStorage.removeItem('comunity_access_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const expireSession = () => { sessionStorage.removeItem('comunity_access_token'); setUser(null); };
    window.addEventListener('comunity:session-expired', expireSession);
    return () => window.removeEventListener('comunity:session-expired', expireSession);
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    setUser,
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
