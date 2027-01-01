"use client";

import {
  createContext,
  startTransition,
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
import { clearTaskCache } from "@/services/tasks";
import { clearExpenseCache } from "@/services/expenses";
import { useRouter } from "next/navigation";

function clearPrivateCaches() {
  clearTaskCache();
  clearExpenseCache();
}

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
  const router = useRouter();
  const [state, setState] = useState<AuthState>({ status: "loading" });
  const request = useRef<AbortController | null>(null);
  const owner = useRef<string | undefined>(undefined);
  const lastCheck = useRef(0);

  const publish = useCallback((next: AuthState) => {
    const id = next.status === "authenticated" ? next.user.id : undefined;
    if (owner.current !== id) clearPrivateCaches();
    owner.current = id;
    setState(next);
  }, []);

  const refresh = useCallback(async () => {
    lastCheck.current = Date.now();
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    try {
      const user = await getCurrentUser(controller.signal);
      if (!controller.signal.aborted)
        publish(user ? { status: "authenticated", user } : { status: "guest" });
    } catch {
      if (!controller.signal.aborted) publish({ status: "error" });
    }
  }, [publish]);

  useEffect(() => {
    const initialCheck = window.setTimeout(() => void refresh(), 0);
    const onFocus = () => {
      if (Date.now() - lastCheck.current >= 10 * 60_000) void refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearTimeout(initialCheck);
      window.removeEventListener("focus", onFocus);
      clearPrivateCaches();
      request.current?.abort();
    };
  }, [refresh]);

  async function signIn(email: string, password: string) {
    const user = await login(email, password);
    if (!user) throw new Error("Sign-in session was not established.");
    request.current?.abort();
    clearPrivateCaches();
    lastCheck.current = Date.now();
    publish({ status: "authenticated", user });
  }

  async function signOut() {
    await logout();
    request.current?.abort();
    clearPrivateCaches();
    lastCheck.current = Date.now();
    // Leave the protected route in the same transition as clearing the session.
    startTransition(() => {
      router.replace("/");
      publish({ status: "guest" });
    });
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
