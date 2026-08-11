"use client";

import Link from "next/link";
import { ClipboardList, Hourglass, Send, Award, CalendarClock, MessageSquareText } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { useAuth } from "@/lib/auth-context";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { formatDateTime, isPastDeadline } from "@/lib/format";
import type { AssignmentDto, SubmissionDto } from "@/lib/api/types";

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useApiData(() =>
    Promise.all([assignmentsApi.getAll(), submissionsApi.getMine()]).then(([assignments, submissions]) => ({
      assignments,
      submissions,
      submissionByAssignmentId: new Map(submissions.map((s) => [s.assignmentId, s])),
    }))
  );

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Dashboard" description="Your assignments, submissions, and feedback at a glance." />
        <ErrorState message={error} onRetry={refetch} />
      </div>
    );
  }

  const submittedCount = data?.submissions.filter((s) => s.status === "Submitted" || s.status === "Late").length ?? 0;
  const reviewedCount = data?.submissions.filter((s) => s.status === "Reviewed").length ?? 0;

  const pendingAssignments = (data?.assignments ?? []).filter(
    (a) => !data?.submissionByAssignmentId.has(a.id) && (!isPastDeadline(a.deadline) || a.allowLateSubmissions)
  );

  const upcomingDeadlines = [...pendingAssignments]
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);

  const recentFeedback = [...(data?.submissions ?? [])]
    .filter((s) => s.status === "Reviewed" && s.feedback)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Welcome back${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Your assignments, submissions, and feedback at a glance."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading || !data ? (
          Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard label="Available" value={data.assignments.length} icon={ClipboardList} tone="indigo" href="/student/assignments" />
            <StatCard label="Pending" value={pendingAssignments.length} icon={Hourglass} tone="amber" hint="Not yet submitted" href="/student/assignments" />
            <StatCard label="Submitted" value={submittedCount} icon={Send} tone="zinc" hint="Awaiting review" />
            <StatCard label="Reviewed" value={reviewedCount} icon={Award} tone="emerald" hint="Marks and feedback ready" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Upcoming deadlines" description="Assignments you haven't submitted yet, soonest first." />
          <CardBody>
            {isLoading || !data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : upcomingDeadlines.length === 0 ? (
              <EmptyState icon={CalendarClock} title="Nothing due." description="You're all caught up - no pending assignments right now." />
            ) : (
              <ul className="flex flex-col divide-y divide-zinc-100">
                {upcomingDeadlines.map((assignment) => (
                  <AssignmentDeadlineRow key={assignment.id} assignment={assignment} />
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recent feedback" description="The latest marks and comments from your teachers." />
          <CardBody>
            {isLoading || !data ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : recentFeedback.length === 0 ? (
              <EmptyState icon={MessageSquareText} title="No feedback yet." description="Reviewed submissions with teacher feedback will appear here." />
            ) : (
              <ul className="flex flex-col divide-y divide-zinc-100">
                {recentFeedback.map((submission) => (
                  <FeedbackRow key={submission.id} submission={submission} />
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function AssignmentDeadlineRow({ assignment }: { assignment: AssignmentDto }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <Link
          href={`/student/assignments/${assignment.id}`}
          className="truncate text-sm font-medium text-zinc-900 hover:text-indigo-700 hover:underline"
        >
          {assignment.title}
        </Link>
        <p className="mt-0.5 truncate text-xs text-zinc-500">
          {assignment.schoolClassName} · {assignment.subjectName}
        </p>
      </div>
      <span className="shrink-0 text-xs font-medium text-amber-700">{formatDateTime(assignment.deadline)}</span>
    </li>
  );
}

function FeedbackRow({ submission }: { submission: SubmissionDto }) {
  return (
    <li className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/student/assignments/${submission.assignmentId}`}
          className="truncate text-sm font-medium text-zinc-900 hover:text-indigo-700 hover:underline"
        >
          {submission.assignmentTitle}
        </Link>
        {submission.marks !== null && (
          <span className="shrink-0 text-xs font-semibold text-emerald-700">{submission.marks} marks</span>
        )}
      </div>
      <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{submission.feedback}</p>
    </li>
  );
}
