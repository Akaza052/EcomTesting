import { create } from "zustand";
import { APP_CONFIG } from "@/app/config/appConfig";
import type { AdminUser, AuthSession } from "@/types/auth.types";

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  rememberMe: boolean;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setSession: (session: AuthSession) => void;
  hydrateSession: () => void;
  logout: () => void;
}

function readStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  const raw =
    window.localStorage.getItem(APP_CONFIG.sessionStorageKey) ??
    window.sessionStorage.getItem(APP_CONFIG.sessionStorageKey);

  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token || !parsed?.user?.email) {
      return null;
    }
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
      clearStoredSessions();
      return null;
    }
    return parsed;
  } catch {
    clearStoredSessions();
    return null;
  }
}

function writeStoredSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  clearStoredSessions();
  const targetStorage = session.rememberMe
    ? window.localStorage
    : window.sessionStorage;
  targetStorage.setItem(APP_CONFIG.sessionStorageKey, JSON.stringify(session));
}

function clearStoredSessions(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(APP_CONFIG.sessionStorageKey);
  window.sessionStorage.removeItem(APP_CONFIG.sessionStorageKey);
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  rememberMe: false,
  isAuthenticated: false,
  isHydrated: false,

  setSession: (session) => {
    writeStoredSession(session);
    set({
      user: session.user,
      token: session.token,
      rememberMe: session.rememberMe,
      isAuthenticated: true,
      isHydrated: true,
    });
  },

  hydrateSession: () => {
    const session = readStoredSession();
    if (session) {
      set({
        user: session.user,
        token: session.token,
        rememberMe: session.rememberMe,
        isAuthenticated: true,
        isHydrated: true,
      });
      return;
    }

    set({
      user: null,
      token: null,
      rememberMe: false,
      isAuthenticated: false,
      isHydrated: true,
    });
  },

  logout: () => {
    clearStoredSessions();
    set({
      user: null,
      token: null,
      rememberMe: false,
      isAuthenticated: false,
      isHydrated: true,
    });
  },
}));

