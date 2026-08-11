"use client";

import Link from "next/link";
import { ClipboardList, FileEdit, CheckCircle2, Hourglass, CalendarClock } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { useAuth } from "@/lib/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime, isPastDeadline } from "@/lib/format";
import type { AssignmentDto } from "@/lib/api/types";

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useApiData(async () => {
    const assignments = await assignmentsApi.getAll();
    const submissionCounts = await Promise.all(
      assignments.map((a) => submissionsApi.getForAssignment(a.id))
    );
    const pendingReview = submissionCounts
      .flat()
      .filter((s) => s.status !== "Reviewed").length;
    return { assignments, pendingReview };
  });

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Dashboard" description="An overview of the assignments and submissions you manage." />
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  const draftCount = data?.assignments.filter((a) => a.status === "Draft").length ?? 0;
  const publishedCount = data?.assignments.filter((a) => a.status === "Published").length ?? 0;

  const recentAssignments = [...(data?.assignments ?? [])]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const upcomingDeadlines = (data?.assignments ?? [])
    .filter((a) => a.status === "Published" && !isPastDeadline(a.deadline))
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Welcome back${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="An overview of the assignments and submissions you manage."
        actions={
          <Link href="/teacher/assignments/new">
            <Button>Create assignment</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Total assignments" value={data.assignments.length} icon={ClipboardList} tone="indigo" href="/teacher/assignments" />
            <StatCard label="Draft" value={draftCount} icon={FileEdit} tone="zinc" href="/teacher/assignments" />
            <StatCard label="Published" value={publishedCount} icon={CheckCircle2} tone="emerald" href="/teacher/assignments" />
            <StatCard label="Pending review" value={data.pendingReview} icon={Hourglass} tone="amber" hint="Submissions awaiting marks" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Recent assignments" description="Your most recently created assignments." />
          <CardBody>
            {isLoading || !data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : recentAssignments.length === 0 ? (
              <EmptyState
                title="No assignments yet."
                description="Create your first assignment to get started."
                action={
                  <Link href="/teacher/assignments/new">
                    <Button size="sm">Create assignment</Button>
                  </Link>
                }
              />
            ) : (
              <AssignmentMiniList assignments={recentAssignments} basePath="/teacher/assignments" showDeadline />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Upcoming deadlines" description="Published assignments closing soonest." />
          <CardBody>
            {isLoading || !data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : upcomingDeadlines.length === 0 ? (
              <EmptyState icon={CalendarClock} title="No upcoming deadlines." description="Published assignments with a future deadline will show up here." />
            ) : (
              <AssignmentMiniList assignments={upcomingDeadlines} basePath="/teacher/assignments" showDeadline />
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function AssignmentMiniList({
  assignments,
  basePath,
  showDeadline,
}: {
  assignments: AssignmentDto[];
  basePath: string;
  showDeadline?: boolean;
}) {
  return (
    <ul className="flex flex-col divide-y divide-zinc-100">
      {assignments.map((assignment) => (
        <li key={assignment.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <Link
              href={`${basePath}/${assignment.id}`}
              className="truncate text-sm font-medium text-zinc-900 hover:text-indigo-700 hover:underline"
            >
              {assignment.title}
            </Link>
            <p className="mt-0.5 truncate text-xs text-zinc-500">
              {assignment.schoolClassName} · {assignment.subjectName}
              {showDeadline && ` · Due ${formatDateTime(assignment.deadline)}`}
            </p>
          </div>
          <AssignmentStatusBadge status={assignment.status} />
        </li>
      ))}
    </ul>
  );
}
