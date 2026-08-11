"use client";

import Link from "next/link";
import { Users, GraduationCap, Building2, BookOpen, ClipboardList, FileCheck2, UserCog } from "lucide-react";
import { usersApi } from "@/lib/api/users";
import { classesApi } from "@/lib/api/classes";
import { subjectsApi } from "@/lib/api/subjects";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { useAuth } from "@/lib/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { SubmissionStatusBadge, AssignmentStatusBadge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useApiData(() =>
    Promise.all([
      usersApi.getAll(),
      classesApi.getAll(),
      subjectsApi.getAll(),
      assignmentsApi.getAll(),
      submissionsApi.getAll(),
    ]).then(([users, classes, subjects, assignments, submissions]) => ({ users, classes, subjects, assignments, submissions }))
  );

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Dashboard" description="A system-wide overview of everyone and everything on the platform." />
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  const teacherCount = data?.users.filter((u) => u.role === "Teacher").length ?? 0;
  const studentCount = data?.users.filter((u) => u.role === "Student").length ?? 0;
  const draftCount = data?.assignments.filter((a) => a.status === "Draft").length ?? 0;
  const publishedCount = data?.assignments.filter((a) => a.status === "Published").length ?? 0;
  const reviewedCount = data?.submissions.filter((s) => s.status === "Reviewed").length ?? 0;
  const pendingReviewCount = (data?.submissions.length ?? 0) - reviewedCount;

  const recentSubmissions = [...(data?.submissions ?? [])]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Welcome back${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="A system-wide overview of everyone and everything on the platform."
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {isLoading || !data ? (
          Array.from({ length: 7 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total Users" value={data.users.length} icon={Users} tone="indigo" href="/admin/users" />
            <StatCard label="Teachers" value={teacherCount} icon={UserCog} tone="indigo" href="/admin/users" />
            <StatCard label="Students" value={studentCount} icon={GraduationCap} tone="indigo" href="/admin/users" />
            <StatCard label="Classes" value={data.classes.length} icon={Building2} tone="zinc" href="/admin/classes" />
            <StatCard label="Subjects" value={data.subjects.length} icon={BookOpen} tone="zinc" href="/admin/subjects" />
            <StatCard
              label="Assignments"
              value={data.assignments.length}
              icon={ClipboardList}
              tone="emerald"
              hint={`${publishedCount} published · ${draftCount} draft`}
              href="/admin/assignments"
            />
            <StatCard
              label="Submissions"
              value={data.submissions.length}
              icon={FileCheck2}
              tone="amber"
              hint={`${reviewedCount} reviewed · ${pendingReviewCount} pending`}
              href="/admin/submissions"
            />
          </>
        )}
      </div>

      <Card>
        <CardHeader title="Recent submissions" description="The most recently submitted student work across the system." />
        <CardBody>
          {isLoading || !data ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : recentSubmissions.length === 0 ? (
            <EmptyState title="No submissions yet." description="Submissions will appear here once students start submitting." />
          ) : (
            <ul className="flex flex-col divide-y divide-zinc-100">
              {recentSubmissions.map((submission) => (
                <li key={submission.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/assignments/${submission.assignmentId}/submissions`}
                      className="truncate text-sm font-medium text-zinc-900 hover:text-indigo-700 hover:underline"
                    >
                      {submission.assignmentTitle}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {submission.studentName} · {formatDateTime(submission.submittedAt)}
                    </p>
                  </div>
                  <SubmissionStatusBadge status={submission.status} />
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      {!isLoading && data && data.assignments.length > 0 && (
        <Card>
          <CardHeader title="Assignments by status" description="A quick snapshot of Draft vs. Published across every class." />
          <CardBody>
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
              <StatusBar label="Published" count={publishedCount} total={data.assignments.length} tone="emerald" />
              <StatusBar label="Draft" count={draftCount} total={data.assignments.length} tone="zinc" />
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function StatusBar({ label, count, total, tone }: { label: string; count: number; total: number; tone: "emerald" | "zinc" }) {
  const percent = total === 0 ? 0 : Math.round((count / total) * 100);
  const barClass = tone === "emerald" ? "bg-emerald-500" : "bg-zinc-400";
  return (
    <div className="flex-1">
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <AssignmentStatusBadge status={label} />
        <span className="text-zinc-500">
          {count} · {percent}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
        <div className={`h-full rounded-full ${barClass} transition-all duration-500`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
