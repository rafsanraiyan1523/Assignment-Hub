import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "zinc" | "indigo" | "emerald" | "amber" | "rose";

const ICON_TONE_CLASSES: Record<Tone, string> = {
  zinc: "bg-zinc-100 text-zinc-600",
  indigo: "bg-indigo-50 text-indigo-600",
  emerald: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  rose: "bg-rose-50 text-rose-600",
};

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: Tone;
  hint?: string;
  href?: string;
}

export function StatCard({ label, value, icon: Icon, tone = "zinc", hint, href }: StatCardProps) {
  const content = (
    <div className="group relative overflow-hidden rounded-2xl border border-zinc-200/70 bg-white p-5 shadow-sm shadow-zinc-900/[0.02] transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md hover:shadow-zinc-900/[0.04]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs leading-tight font-medium tracking-wide text-zinc-500 uppercase">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 tabular-nums">{value}</p>
          {hint && <p className="mt-1.5 text-xs text-zinc-400">{hint}</p>}
        </div>
        <div className={cn("shrink-0 rounded-xl p-2.5", ICON_TONE_CLASSES[tone])} aria-hidden="true">
          <Icon className="h-4.5 w-4.5" strokeWidth={2} />
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
        {content}
      </Link>
    );
  }

  return content;
}
