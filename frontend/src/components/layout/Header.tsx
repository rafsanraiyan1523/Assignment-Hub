"use client";

import { Menu, GraduationCap } from "lucide-react";

/** Mobile-only top bar: the sidebar (visible from lg: up) already carries the logo, nav, and
 *  user/logout section, so on desktop no header chrome is needed - each page's own PageHeader
 *  carries page-level context instead. */
export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200/70 bg-white/80 px-4 backdrop-blur-sm lg:hidden">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="-ml-1.5 rounded-lg p-2 text-zinc-600 transition-colors hover:bg-zinc-100"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white">
          <GraduationCap className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
        </span>
        <span className="text-sm font-semibold text-zinc-900">Assignment Hub</span>
      </span>
    </header>
  );
}
