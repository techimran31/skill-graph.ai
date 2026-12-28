"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { authStore } from "@/store/authStore";
import type { User } from "@/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (fullName: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Stable snapshot for SSR — a fresh object here would loop the store subscription.
const SERVER_SNAPSHOT = { user: null, loading: false, ready: false } as const;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    authStore.subscribe,
    authStore.getSnapshot,
    () => SERVER_SNAPSHOT,
  );

  useEffect(() => {
    authStore.bootstrap();
  }, []);

  const refresh = useCallback(async () => {
    const { authService } = await import("@/services");
    const user = await authService.me();
    authStore.setUser(user);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        loading: state.loading,
        ready: state.ready,
        login: authStore.login,
        register: authStore.register,
        logout: authStore.logout,
        refresh,
        setUser: authStore.setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
