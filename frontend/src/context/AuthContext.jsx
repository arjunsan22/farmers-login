import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({ cartCount: 0, wishlistCount: 0 });

  const refreshCounts = useCallback(async (activeUser) => {
    const targetUser = activeUser !== undefined ? activeUser : user;
    if (!targetUser) {
      setCounts({ cartCount: 0, wishlistCount: 0 });
      return;
    }
    try {
      const [cartRes, wishRes] = await Promise.all([
        api.get('/cart'),
        api.get('/wishlist'),
      ]);
      setCounts({
        cartCount: cartRes.data?.itemCount || 0,
        wishlistCount: wishRes.data?.count || 0,
      });
    } catch {
      // Keep existing counts if transient error
    }
  }, [user]);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      const nextUser = data.user || null;
      setUser(nextUser);
      await refreshCounts(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      setCounts({ cartCount: 0, wishlistCount: 0 });
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setCounts({ cartCount: 0, wishlistCount: 0 });
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, loading, refreshUser, logout, counts, setCounts, refreshCounts }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
