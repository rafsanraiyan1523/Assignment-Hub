import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Wraps any <table> in a horizontally-scrollable container so it stays usable on small screens. */
export function TableContainer({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-separate border-spacing-0 text-sm">{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-zinc-100 px-4 py-3 text-left text-xs font-semibold tracking-wide text-zinc-500 uppercase",
        className
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn("border-b border-zinc-100 px-4 py-3.5 align-middle text-zinc-700", className)}>{children}</td>;
}

/** A hoverable, optionally clickable table row - use for every <tr> in a data table body. */
export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return <tr className={cn("transition-colors hover:bg-zinc-50/80", className)}>{children}</tr>;
}
