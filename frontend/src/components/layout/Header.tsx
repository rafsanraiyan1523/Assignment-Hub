"use client";

import { useAuth } from "@/lib/auth-context";
import { RoleBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2.5 5h15M2.5 10h15M2.5 15h15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <span className="hidden text-sm font-semibold text-slate-900 sm:block">
          Assignment &amp; Submission Management System
        </span>
        <span className="text-sm font-semibold text-slate-900 sm:hidden">ASMS</span>
      </div>

      {user && (
        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <RoleBadge role={user.role} />
          <Button variant="secondary" size="sm" onClick={logout}>
            Log out
          </Button>
        </div>
      )}
    </header>
  );
}
