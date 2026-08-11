"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { useAuth } from "@/lib/auth-context";
import { RoleBadge } from "@/components/ui/Badge";
import type { NavItem } from "@/components/layout/nav-config";

/** A nav item whose href is a bare section root ("/admin") should only be active on an exact
 *  match - otherwise it would also light up on every deeper route in that section ("/admin/users"
 *  starts with "/admin/" too). Deeper items still match by prefix, so a detail page like
 *  "/teacher/assignments/123" keeps "My Assignments" highlighted. */
function isNavItemActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  const isSectionRoot = href.split("/").filter(Boolean).length <= 1;
  return !isSectionRoot && pathname.startsWith(`${href}/`);
}

export function Sidebar({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-zinc-100 px-5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
          <GraduationCap className="h-4.5 w-4.5" strokeWidth={2.25} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold tracking-tight text-zinc-900">Assignment&nbsp;Hub</span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-4" aria-label="Primary">
        {items.map((item) => {
          const isActive = isNavItemActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              )}
            >
              <Icon
                className={cn("h-4.5 w-4.5 shrink-0", isActive ? "text-indigo-600" : "text-zinc-400 group-hover:text-zinc-500")}
                strokeWidth={2}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {user && (
        <div className="shrink-0 border-t border-zinc-100 p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900">{user.name}</p>
              <p className="truncate text-xs text-zinc-500">{user.email}</p>
            </div>
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 px-2">
            <RoleBadge role={user.role} />
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
