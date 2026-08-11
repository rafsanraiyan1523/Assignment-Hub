import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Forbidden({ homeHref }: { homeHref: string }) {
  return (
    <div className="bg-canvas flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="rounded-full bg-rose-100 p-3 text-rose-600" aria-hidden="true">
        <ShieldAlert className="h-7 w-7" strokeWidth={1.75} />
      </div>
      <h1 className="text-xl font-semibold text-zinc-900">You don&apos;t have permission to view this page</h1>
      <p className="max-w-sm text-sm text-zinc-500">
        Your account doesn&apos;t have the required role for this section. If you think this is a mistake, contact
        an administrator.
      </p>
      <Link href={homeHref}>
        <Button variant="primary">Go to my dashboard</Button>
      </Link>
    </div>
  );
}
