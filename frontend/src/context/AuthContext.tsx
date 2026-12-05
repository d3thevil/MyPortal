"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUser,
  login,
  logout,
  type PortalUser,
} from "@/services/auth";

type AuthState =
  | { status: "loading" | "guest" | "error" }
  | { status: "authenticated"; user: PortalUser };

const AuthContext = createContext<{
  state: AuthState;
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
} | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });
  const request = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    try {
      const user = await getCurrentUser(controller.signal);
      if (!controller.signal.aborted)
        setState(
          user ? { status: "authenticated", user } : { status: "guest" },
        );
    } catch {
      if (!controller.signal.aborted) setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    const initialCheck = window.setTimeout(() => void refresh(), 0);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(initialCheck);
      window.removeEventListener("focus", refresh);
      request.current?.abort();
    };
  }, [refresh]);

  async function signIn(email: string, password: string) {
    await login(email, password);
    const user = await getCurrentUser();
    if (!user) throw new Error("Sign-in session was not established.");
    request.current?.abort();
    setState({ status: "authenticated", user });
  }

  async function signOut() {
    await logout();
    request.current?.abort();
    setState({ status: "guest" });
  }

  return (
    <AuthContext.Provider value={{ state, refresh, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth requires AuthProvider.");
  return auth;
}
