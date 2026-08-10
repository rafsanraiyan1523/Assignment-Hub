"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth, homeRouteForRole } from "@/lib/auth-context";
import { LoadingState } from "@/components/ui/States";
import { Forbidden } from "@/components/Forbidden";
import type { UserRole } from "@/lib/api/types";

/**
 * Client-side authorization gate for a role-specific section. Unauthenticated visitors are
 * redirected to /login (mirroring proxy.ts, which normally catches this first). Authenticated
 * users whose role isn't allowed see an explicit Forbidden state instead of being redirected -
 * the backend is still the real authority on every API call regardless of what this renders.
 */
export function RoleGuard({ allow, children }: { allow: UserRole[]; children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return <LoadingState label="Checking your session…" />;
  }

  if (!user) {
    return <LoadingState label="Redirecting to login…" />;
  }

  if (!allow.includes(user.role)) {
    return <Forbidden homeHref={homeRouteForRole(user.role)} />;
  }

  return <>{children}</>;
}
