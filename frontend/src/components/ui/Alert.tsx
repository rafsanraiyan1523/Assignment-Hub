import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "success" | "error" | "info";

const TONE_CLASSES: Record<Tone, string> = {
  success: "bg-emerald-50 text-emerald-800 border-emerald-200 [&_svg]:text-emerald-600",
  error: "bg-rose-50 text-rose-800 border-rose-200 [&_svg]:text-rose-600",
  info: "bg-indigo-50 text-indigo-800 border-indigo-200 [&_svg]:text-indigo-600",
};

const TONE_ICON = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function Alert({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  const Icon = TONE_ICON[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm", TONE_CLASSES[tone])}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
