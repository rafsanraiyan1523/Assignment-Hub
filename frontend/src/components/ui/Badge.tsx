import { cn } from "@/lib/cn";

type Tone = "gray" | "green" | "blue" | "amber" | "purple" | "red";

const TONE_CLASSES: Record<Tone, string> = {
  gray: "bg-slate-100 text-slate-700 ring-slate-500/20",
  green: "bg-green-100 text-green-800 ring-green-600/20",
  blue: "bg-blue-100 text-blue-800 ring-blue-600/20",
  amber: "bg-amber-100 text-amber-800 ring-amber-600/20",
  purple: "bg-purple-100 text-purple-800 ring-purple-600/20",
  red: "bg-red-100 text-red-800 ring-red-600/20",
};

export function Badge({ tone = "gray", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        TONE_CLASSES[tone]
      )}
    >
      {children}
    </span>
  );
}

const ASSIGNMENT_STATUS_TONE: Record<string, Tone> = {
  Draft: "gray",
  Published: "green",
};

const SUBMISSION_STATUS_TONE: Record<string, Tone> = {
  Submitted: "blue",
  Late: "amber",
  Reviewed: "purple",
};

export function AssignmentStatusBadge({ status }: { status: string }) {
  return <Badge tone={ASSIGNMENT_STATUS_TONE[status] ?? "gray"}>{status}</Badge>;
}

export function SubmissionStatusBadge({ status }: { status: string }) {
  return <Badge tone={SUBMISSION_STATUS_TONE[status] ?? "gray"}>{status}</Badge>;
}

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return <Badge tone={isActive ? "green" : "red"}>{isActive ? "Active" : "Inactive"}</Badge>;
}

export function RoleBadge({ role }: { role: string }) {
  const tone: Tone = role === "Admin" ? "purple" : role === "Teacher" ? "blue" : "gray";
  return <Badge tone={tone}>{role}</Badge>;
}
