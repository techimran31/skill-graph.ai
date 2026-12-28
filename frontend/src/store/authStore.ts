"use client";

/**
 * Minimal auth store built on useSyncExternalStore — no external state library.
 * Holds the current user and exposes actions that keep the API token in sync.
 */
import { authService } from "@/services";
import { getToken, setToken } from "@/services/api";
import type { User } from "@/types";

type State = {
  user: User | null;
  loading: boolean;
  ready: boolean;
};

let state: State = { user: null, loading: false, ready: false };
const listeners = new Set<() => void>();

function set(partial: Partial<State>) {
  state = { ...state, ...partial };
  listeners.forEach((l) => l());
}

export const authStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot() {
    return state;
  },
  async bootstrap() {
    if (state.ready || state.loading) return;
    if (!getToken()) {
      set({ ready: true });
      return;
    }
    set({ loading: true });
    try {
      const user = await authService.me();
      set({ user, loading: false, ready: true });
    } catch {
      setToken(null);
      set({ user: null, loading: false, ready: true });
    }
  },
  async login(email: string, password: string) {
    const res = await authService.login({ email, password });
    setToken(res.access_token);
    set({ user: res.user, ready: true });
    return res.user;
  },
  async register(full_name: string, email: string, password: string) {
    const res = await authService.register({ full_name, email, password });
    setToken(res.access_token);
    set({ user: res.user, ready: true });
    return res.user;
  },
  setUser(user: User) {
    set({ user });
  },
  async logout() {
    await authService.logout();
    set({ user: null });
  },
};
