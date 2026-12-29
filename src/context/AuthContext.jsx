import { createContext, useContext, useEffect, useState } from 'react';
import * as api from '../lib/api';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      const u = await api.getCurrentUser();
      setUser(u);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    if (isSupabaseConfigured && supabase) {
      const { data } = supabase.auth.onAuthStateChange(() => {
        refresh();
      });
      return () => data.subscription.unsubscribe();
    }
  }, []);

  const value = {
    user,
    loading,
    signIn: async (email, password) => {
      const u = await api.signIn(email, password);
      setUser(u);
      return u;
    },
    signUp: async (payload) => {
      await api.signUp(payload);
      const u = await api.getCurrentUser();
      setUser(u);
      return u;
    },
    signOut: async () => {
      await api.signOut();
      setUser(null);
    },
    resetPassword: api.resetPassword,
    getPassword: api.getPassword,
    updatePassword: api.updatePassword,
    updateProfile: async (payload) => {
      const u = await api.updateProfile(payload);
      setUser(u);
      return u;
    },
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth ko AuthProvider ke andar use karein');
  return ctx;
}
