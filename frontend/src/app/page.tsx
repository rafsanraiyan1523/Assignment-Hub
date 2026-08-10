"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, homeRouteForRole } from "@/lib/auth-context";
import { LoadingState } from "@/components/ui/States";

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    router.replace(user ? homeRouteForRole(user.role) : "/login");
  }, [isLoading, user, router]);

  return <LoadingState label="Loading…" />;
}
