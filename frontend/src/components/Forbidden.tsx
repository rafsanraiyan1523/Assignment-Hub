import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function Forbidden({ homeHref }: { homeHref: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <div className="rounded-full bg-red-100 p-3 text-red-600" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 20 20" fill="none">
          <path
            d="M10 6.5v4M10 13.5h.01M18 10a8 8 0 11-16 0 8 8 0 0116 0z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <h1 className="text-xl font-semibold text-slate-900">You don&apos;t have permission to view this page</h1>
      <p className="max-w-sm text-sm text-slate-500">
        Your account doesn&apos;t have the required role for this section. If you think this is a mistake, contact
        an administrator.
      </p>
      <Link href={homeHref}>
        <Button variant="primary">Go to my dashboard</Button>
      </Link>
    </div>
  );
}
