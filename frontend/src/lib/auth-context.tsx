"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { clearAuthSession, getStoredToken, getStoredUser, saveAuthSession } from "@/lib/auth-storage";
import type { UserDto } from "@/lib/api/types";

interface AuthContextValue {
  user: UserDto | null;
  /** True only while the very first session check (cookie -> /api/auth/me) is in flight. */
  isLoading: boolean;
  login: (email: string, password: string) => Promise<UserDto>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function homeRouteForRole(role: UserDto["role"]): string {
  switch (role) {
    case "Admin":
      return "/admin";
    case "Teacher":
      return "/teacher";
    case "Student":
      return "/student";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Cookies are client-only, so server and client must render the exact same "unknown yet" state
  // on the very first paint (isLoading=true, user=null) or React throws a hydration mismatch.
  // The real session is resolved in the effect below, which only ever runs client-side.
  const [user, setUser] = useState<UserDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = getStoredToken();
    const cachedUser = getStoredUser();

    if (!token || !cachedUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resolving client-only state (cookies) that has no server-rendered equivalent to reconcile against; this is the first moment it can be known.
      setIsLoading(false);
      return;
    }

    // Trust the cached profile immediately (fast paint), then confirm it's still valid
    // in the background - the backend remains the source of truth for the session.
    setUser(cachedUser);

    authApi
      .me()
      .then((freshUser) => setUser(freshUser))
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          clearAuthSession();
          setUser(null);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    saveAuthSession(response.accessToken, response.user, response.expiresAtUtc);
    setUser(response.user);
    return response.user;
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    router.push("/login");
  }, [router]);

  return <AuthContext.Provider value={{ user, isLoading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
