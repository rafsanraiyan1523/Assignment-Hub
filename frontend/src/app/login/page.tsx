"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GraduationCap, ClipboardCheck, Users2, ShieldCheck } from "lucide-react";
import { useAuth, homeRouteForRole } from "@/lib/auth-context";
import { ApiError } from "@/lib/api/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

function LoginForm() {
  const { user, isLoading: isSessionLoading, login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isSessionLoading && user) {
      const redirect = searchParams.get("redirect");
      router.replace(redirect && redirect.startsWith("/") ? redirect : homeRouteForRole(user.role));
    }
  }, [isSessionLoading, user, router, searchParams]);

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setFormError(null);
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      const redirect = searchParams.get("redirect");
      router.replace(redirect && redirect.startsWith("/") ? redirect : homeRouteForRole(loggedInUser.role));
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Unable to log in. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-canvas flex min-h-screen">
      {/* Brand panel - desktop only */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-zinc-900 p-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-90"
          style={{
            backgroundImage:
              "radial-gradient(50rem 30rem at 10% 0%, rgba(99,102,241,0.35), transparent 60%), radial-gradient(40rem 26rem at 100% 100%, rgba(79,70,229,0.28), transparent 55%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
            <GraduationCap className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Assignment Hub</span>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            Assignments and submissions, organized in one place.
          </h1>
          <p className="mt-4 text-sm leading-6 text-white/70">
            A focused workspace for admins, teachers, and students to manage classes, publish assignments, and track
            grading from submission to feedback.
          </p>

          <ul className="mt-8 flex flex-col gap-3.5 text-sm text-white/80">
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/10">
                <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Draft, publish, and track assignments end to end
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/10">
                <Users2 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Role-based access for Admins, Teachers, and Students
            </li>
            <li className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/10">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              Deadlines, marks, and feedback enforced server-side
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-white/40">Assignment &amp; Submission Management System</p>
      </div>

      {/* Form panel */}
      <div className="flex w-full flex-col items-center justify-center px-4 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 text-center lg:hidden">
            <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
              <GraduationCap className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
            </span>
            <h1 className="text-lg font-semibold text-zinc-900">Assignment &amp; Submission Management System</h1>
          </div>

          <div className="mb-6 hidden text-center lg:block">
            <h2 className="text-xl font-semibold text-zinc-900">Welcome back</h2>
            <p className="mt-1 text-sm text-zinc-500">Sign in to continue to your dashboard</p>
          </div>
          <p className="mb-6 text-center text-sm text-zinc-500 lg:hidden">Sign in to continue</p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4 rounded-2xl border border-zinc-200/70 bg-white p-6 shadow-sm shadow-zinc-900/[0.03]"
          >
            {formError && <Alert tone="error">{formError}</Alert>}

            <Input
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              required
              placeholder="you@school.edu"
            />

            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
              required
              placeholder="••••••••"
            />

            <Button type="submit" isLoading={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-400">
            Demo accounts: admin@demo.local · teacher1@demo.local · student1@demo.local (password: Passw0rd!)
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
