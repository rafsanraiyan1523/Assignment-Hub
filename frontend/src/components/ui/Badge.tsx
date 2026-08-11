import { cn } from "@/lib/cn";

type Tone = "zinc" | "emerald" | "indigo" | "amber" | "violet" | "rose";

const TONE_CLASSES: Record<Tone, string> = {
  zinc: "bg-zinc-100 text-zinc-600 ring-zinc-500/10",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-600/15",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/15",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/15",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/15",
};

const DOT_CLASSES: Record<Tone, string> = {
  zinc: "bg-zinc-400",
  emerald: "bg-emerald-500",
  indigo: "bg-indigo-500",
  amber: "bg-amber-500",
  violet: "bg-violet-500",
  rose: "bg-rose-500",
};

export function Badge({ tone = "zinc", dot = true, children }: { tone?: Tone; dot?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        TONE_CLASSES[tone]
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT_CLASSES[tone])} aria-hidden="true" />}
      {children}
    </span>
  );
}

const ASSIGNMENT_STATUS_TONE: Record<string, Tone> = {
  Draft: "zinc",
  Published: "emerald",
};

const SUBMISSION_STATUS_TONE: Record<string, Tone> = {
  Submitted: "indigo",
  Late: "amber",
  Reviewed: "violet",
};

export function AssignmentStatusBadge({ status }: { status: string }) {
  return <Badge tone={ASSIGNMENT_STATUS_TONE[status] ?? "zinc"}>{status}</Badge>;
}

export function SubmissionStatusBadge({ status }: { status: string }) {
  return <Badge tone={SUBMISSION_STATUS_TONE[status] ?? "zinc"}>{status}</Badge>;
}

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return <Badge tone={isActive ? "emerald" : "rose"}>{isActive ? "Active" : "Inactive"}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  const tone: Tone = role === "Admin" ? "violet" : role === "Teacher" ? "indigo" : "zinc";
  return <Badge tone={tone}>{role}</Badge>;
}
