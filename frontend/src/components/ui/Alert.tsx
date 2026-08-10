import { cn } from "@/lib/cn";

type Tone = "success" | "error" | "info";

const TONE_CLASSES: Record<Tone, string> = {
  success: "bg-green-50 text-green-800 border-green-200",
  error: "bg-red-50 text-red-800 border-red-200",
  info: "bg-blue-50 text-blue-800 border-blue-200",
};

export function Alert({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-md border px-3 py-2 text-sm", TONE_CLASSES[tone])}>
      {children}
    </div>
  );
}
