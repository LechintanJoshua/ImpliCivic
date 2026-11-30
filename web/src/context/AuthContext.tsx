import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUserJson,
  login as apiLogin,
  register as apiRegister,
  setStoredToken,
  setStoredUserJson,
  setUnauthorizedHandler,
} from '../api';
import type { LoginRequest, RegisterRequest, User } from '../types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (payload: LoginRequest) => Promise<User>;
  register: (payload: RegisterRequest) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) {
      return true;
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };
    if (typeof payload.exp !== 'number') {
      return true;
    }
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

function readInitialSession(): { token: string | null; user: User | null } {
  const token = getStoredToken();
  const userJson = getStoredUserJson();

  if (!token || !userJson || isJwtExpired(token)) {
    clearStoredSession();
    return { token: null, user: null };
  }

  try {
    const user = JSON.parse(userJson) as User;
    if (typeof user?.id !== 'number' || typeof user?.role !== 'string') {
      clearStoredSession();
      return { token: null, user: null };
    }
    return { token, user };
  } catch {
    clearStoredSession();
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<{ token: string | null; user: User | null }>(
    () => readInitialSession(),
  );

  const logout = useCallback(() => {
    clearStoredSession();
    setSession({ token: null, user: null });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (payload: LoginRequest): Promise<User> => {
    const result = await apiLogin(payload);
    setStoredToken(result.token);
    setStoredUserJson(JSON.stringify(result.user));
    setSession({ token: result.token, user: result.user });
    return result.user;
  }, []);

  const register = useCallback(async (payload: RegisterRequest): Promise<User> => {
    return apiRegister(payload);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token && session.user),
      isAdmin: session.user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [session.user, session.token, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth trebuie folosit în interiorul lui AuthProvider.');
  }
  return ctx;
}
