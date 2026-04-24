import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { AuthState, SaasEvent } from '../types/index';
import { api } from '../api/client';

interface AppContextType {
  auth: AuthState;
  setAuth: (auth: AuthState) => void;
  logout: () => void;
  activeEvent: SaasEvent | null;
  setActiveEvent: (event: SaasEvent | null) => void;
  unreadCount: number;
  refreshUnread: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = 'saas_auth';

export function AppProvider({ children }: { children: ReactNode }) {
  const [auth, setAuthState] = useState<AuthState>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try { return JSON.parse(stored) as AuthState; } catch { /* ignore */ }
    }
    return { isAuthenticated: false, type: null };
  });

  const [activeEvent, setActiveEvent] = useState<SaasEvent | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const setAuth = useCallback((newAuth: AuthState) => {
    setAuthState(newAuth);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newAuth));
  }, []);

  const logout = useCallback(() => {
    setAuthState({ isAuthenticated: false, type: null });
    localStorage.removeItem(STORAGE_KEY);
    setUnreadCount(0);
  }, []);

  const refreshUnread = useCallback(() => {
    if (auth.isAuthenticated && auth.type === 'participant' && auth.participantId && auth.eventId) {
      api
        .get(`/messages/${auth.participantId}/unread?eventId=${auth.eventId}`)
        .then((res) => setUnreadCount((res.data as { count: number }).count))
        .catch(() => { /* ignore */ });
    }
  }, [auth]);

  useEffect(() => {
    api
      .get('/events/active')
      .then((res) => setActiveEvent(res.data as SaasEvent | null))
      .catch(() => setActiveEvent(null));
  }, []);

  useEffect(() => {
    refreshUnread();
    const interval = setInterval(refreshUnread, 30000);
    return () => clearInterval(interval);
  }, [refreshUnread]);

  return (
    <AppContext.Provider value={{ auth, setAuth, logout, activeEvent, setActiveEvent, unreadCount, refreshUnread }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
