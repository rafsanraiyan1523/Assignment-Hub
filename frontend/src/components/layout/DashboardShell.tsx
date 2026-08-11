"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { NAV_ITEMS } from "@/components/layout/nav-config";
import type { UserRole } from "@/lib/api/types";

/**
 * Takes a plain `role` string (not the nav items themselves, which contain lucide icon
 * components) - the icon-bearing NAV_ITEMS lookup happens here, inside the "use client" boundary,
 * because Server Component layouts can't pass function props into Client Components.
 */
export function DashboardShell({ role, children }: { role: UserRole; children: ReactNode }) {
  const navItems = NAV_ITEMS[role];
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile drawer automatically on navigation - synchronizing local UI state with the
  // router (an external system), not a derived-state anti-pattern, so the direct setState is
  // intentional here (same precedent as the deliberate exception in useApiData.ts).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMobileNavOpen(false);
  }, [pathname]);

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Header onMenuClick={() => setIsMobileNavOpen(true)} />

      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-zinc-200/70 bg-white lg:block">
        <Sidebar items={navItems} />
      </aside>

      {/* Mobile sidebar drawer */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="animate-fade-in fixed inset-0 bg-zinc-900/40 backdrop-blur-[2px]"
            onClick={() => setIsMobileNavOpen(false)}
          />
          <div className="animate-slide-in-left relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-xl">
            <Sidebar items={navItems} onNavigate={() => setIsMobileNavOpen(false)} />
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
