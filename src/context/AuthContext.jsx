/* eslint-disable react-refresh/only-export-components */
// =========================================================
// AuthContext — état d'authentification + statut premium global
// =========================================================

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  registerEmail,
  loginEmail,
  signOut,
  subscribeAuth,
  setDemoPremium,
} from '../lib/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [state, setState] = useState({
    user: null,
    premium: false,
    loading: true,
    demo: false,
  });

  useEffect(() => {
    const unsub = subscribeAuth(setState);
    return unsub;
  }, []);

  const register = useCallback(async (email, password) => {
    const user = await registerEmail(email, password);
    setState((s) => ({ ...s, user, premium: user.premium || false }));
    return user;
  }, []);

  const login = useCallback(async (email, password) => {
    const user = await loginEmail(email, password);
    setState((s) => ({ ...s, user, premium: user.premium || false }));
    return user;
  }, []);

  const logout = useCallback(async () => {
    await signOut();
    setState({ user: null, premium: false, loading: false, demo: false });
  }, []);

  // Rafraîchit le statut premium après un paiement (utile en mode démo)
  const refreshPremium = useCallback(() => {
    setState((s) => ({
      ...s,
      premium: s.demo ? localStorage.getItem('raimiprompts_demo_premium') === '1' : s.premium,
    }));
  }, []);

  // Mode démo : activer premium localement (pour test sans backend)
  const enableDemoPremium = useCallback(() => {
    setDemoPremium(true);
    refreshPremium();
  }, [refreshPremium]);

  const value = {
    user: state.user,
    premium: state.premium,
    loading: state.loading,
    demo: state.demo,
    isAuthenticated: Boolean(state.user),
    register,
    login,
    logout,
    refreshPremium,
    enableDemoPremium,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans un AuthProvider');
  return ctx;
}
