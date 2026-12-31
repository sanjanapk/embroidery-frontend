'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginRequest } from '@/lib/auth';
import { setToken, clearToken } from '@/lib/tokenStore';
import { decodeToken, extractRoles, extractUsername, isTokenExpired } from '@/lib/jwt';
import { authBus } from '@/lib/eventBus';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  // `status`: 'checking' | 'authenticated' | 'guest'
  // There is no persisted session by design (token lives in memory only),
  // so on first mount we are always a guest until login() runs.
  const [status, setStatus] = useState('guest');
  const [user, setUser] = useState(null); // { username, roles, raw payload }

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    setStatus('guest');
    router.push('/login');
  }, [router]);

  useEffect(() => {
    const unsubscribe = authBus.subscribe((evt) => {
      if (evt?.reason === 'unauthorized') {
        logout();
      }
    });
    return unsubscribe;
  }, [logout]);

  const login = useCallback(async (username, password) => {
    const token = await loginRequest(username, password);
    const payload = decodeToken(token);

    if (!payload) {
      throw new Error('Received an invalid token from the server.');
    }
    if (isTokenExpired(payload)) {
      throw new Error('Received an already-expired token from the server.');
    }

    setToken(token);
    const roles = extractRoles(payload);
    setUser({ username: extractUsername(payload) || username, roles, raw: payload });
    setStatus('authenticated');
    return roles;
  }, []);

  const hasRole = useCallback(
    (allowedRoles) => {
      if (!allowedRoles || allowedRoles.length === 0) return true;
      if (!user?.roles?.length) return false;
      return allowedRoles.some((r) => user.roles.includes(r));
    },
    [user]
  );

  const value = useMemo(
    () => ({ status, user, login, logout, hasRole }),
    [status, user, login, logout, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
