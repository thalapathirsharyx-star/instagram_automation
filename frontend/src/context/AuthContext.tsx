import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import api from '../lib/axios';
import { getSocketUrl } from '../lib/socket';

export type SuperAdminSubRole = 'Owner' | 'Support' | 'Security';

const VALID_SUB_ROLES: readonly SuperAdminSubRole[] = ['Owner', 'Support', 'Security'];

function parseSubRoleFromToken(jwtToken: string | null, roleCode?: string): SuperAdminSubRole | undefined {
  const fallback = roleCode === 'SUPER_ADMIN' ? 'Owner' : undefined;
  if (!jwtToken) return fallback;
  try {
    const parts = jwtToken.split('.');
    if (parts.length < 2) return fallback;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    const candidate = payload?.super_admin_sub_role;
    if (VALID_SUB_ROLES.includes(candidate)) return candidate;
    return roleCode === 'SUPER_ADMIN' || payload?.user_role_code === 'SUPER_ADMIN' ? 'Owner' : undefined;
  } catch {
    return fallback;
  }
}

interface User {
  id: string;
  email: string;
  role: string;
  roleCode: string;
  roleId: string;
  superAdminSubRole?: SuperAdminSubRole;
  companyId?: string;
  company?: any;
  twoFactorEnabled?: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, userData: any) => void;
  logout: () => void;
  updateUser: (updatedFields: Partial<User>) => void;
  refreshSubscription: (force?: boolean) => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SUBSCRIPTION_SYNC_THROTTLE_MS = 15_000;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [isLoading, setIsLoading] = useState(true);
  const userRef = useRef<User | null>(null);
  const lastSyncRef = useRef<number>(0);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        const hydrated: User =
          parsed?.roleCode === 'SUPER_ADMIN' && !parsed?.superAdminSubRole
            ? { ...parsed, superAdminSubRole: parseSubRoleFromToken(storedToken, parsed?.roleCode) }
            : parsed;
        setToken(storedToken);
        setUser(hydrated);
        userRef.current = hydrated;
      } catch (e) {
        console.error('Failed to parse stored user', e);
        logout();
      }
    }
    setIsLoading(false);
  }, []);

  const login = (newToken: string, userData: any) => {
    const resolvedSubRole = VALID_SUB_ROLES.includes(userData?.super_admin_sub_role)
      ? (userData.super_admin_sub_role as SuperAdminSubRole)
      : parseSubRoleFromToken(newToken, userData?.user_role_code);
    const formattedUser: User = {
      id: userData.user_id,
      email: userData.email,
      role: userData.user_role_name,
      roleCode: userData.user_role_code,
      roleId: userData.user_role_id,
      ...(resolvedSubRole ? { superAdminSubRole: resolvedSubRole } : {}),
      companyId: userData.company_id,
      company: userData.company,
      twoFactorEnabled: userData.two_factor_enabled
    };
    
    lastSyncRef.current = 0;
    userRef.current = formattedUser;
    setToken(newToken);
    setUser(formattedUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(formattedUser));
    localStorage.setItem('isAuthenticated', 'true'); // Keep for backward compatibility if needed
  };

  const updateUser = useCallback((updatedFields: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updatedUser = { ...prev, ...updatedFields };
      userRef.current = updatedUser;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      return updatedUser;
    });
  }, []);

  const applySubscriptionPatch = useCallback((patch: Record<string, unknown>) => {
    if (!patch) return;
    setUser((prev) => {
      if (!prev) return prev;
      const currentCompany = prev.company || {};
      const nextCompany = {
        ...currentCompany,
        ...(patch.plan !== undefined ? { plan: patch.plan } : {}),
        ...(patch.plan_expires_at !== undefined ? { plan_expires_at: patch.plan_expires_at } : {}),
        ...(patch.monthly_ai_usage !== undefined ? { monthly_ai_usage: patch.monthly_ai_usage } : {}),
        ...(patch.is_complimentary !== undefined ? { is_complimentary: patch.is_complimentary } : {}),
        ...(patch.subscription_status !== undefined ? { subscription_status: patch.subscription_status } : {}),
        ...(patch.current_period_start !== undefined ? { current_period_start: patch.current_period_start } : {}),
        ...(patch.current_period_end !== undefined ? { current_period_end: patch.current_period_end } : {}),
      };

      const unchanged =
        currentCompany.plan === nextCompany.plan &&
        currentCompany.plan_expires_at === nextCompany.plan_expires_at &&
        currentCompany.monthly_ai_usage === nextCompany.monthly_ai_usage &&
        currentCompany.is_complimentary === nextCompany.is_complimentary &&
        currentCompany.subscription_status === nextCompany.subscription_status &&
        currentCompany.current_period_start === nextCompany.current_period_start &&
        currentCompany.current_period_end === nextCompany.current_period_end;

      if (unchanged) return prev;

      const nextUser = { ...prev, company: nextCompany };
      userRef.current = nextUser;
      localStorage.setItem('user', JSON.stringify(nextUser));
      return nextUser;
    });
  }, []);

  const refreshSubscription = useCallback(async (force = false) => {
    const activeToken = localStorage.getItem('token');
    const activeUser = userRef.current;
    if (!activeToken || !activeUser?.companyId || activeUser.roleCode === 'SUPER_ADMIN') {
      return;
    }

    const now = Date.now();
    if (!force && now - lastSyncRef.current < SUBSCRIPTION_SYNC_THROTTLE_MS) {
      return;
    }
    lastSyncRef.current = now;

    try {
      const res = await api.get('/Company/SubscriptionSummary');
      if ((res.data?.Type === 'S' || res.data?.Type === 'Success') && res.data?.Data) {
        applySubscriptionPatch(res.data.Data);
      }
    } catch {
      // Keep existing local snapshot if a background refresh fails transiently.
    }
  }, [applySubscriptionPatch]);

  // Synchronize client workspace plan immediately on load, window focus, and live plan_updated pushes.
  useEffect(() => {
    if (!token || !user?.companyId || user.roleCode === 'SUPER_ADMIN') {
      return;
    }

    void refreshSubscription(true);

    const onFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshSubscription(false);
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    const socket = io(getSocketUrl(), {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      path: '/socket.io',
      auth: { token },
    });

    socket.on('plan_updated', (payload: Record<string, unknown>) => {
      applySubscriptionPatch(payload);
    });

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
      socket.disconnect();
    };
  }, [token, user?.companyId, user?.roleCode, refreshSubscription, applySubscriptionPatch]);

  const logout = () => {
    lastSyncRef.current = 0;
    userRef.current = null;
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      logout, 
      updateUser,
      refreshSubscription,
      isAuthenticated: !!token,
      isLoading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
