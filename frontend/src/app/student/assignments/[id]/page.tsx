"use client";

import { use } from "react";
import { CalendarClock, Award, RotateCcw, UserRound, FileText } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { SubmissionPanel } from "@/components/student/SubmissionPanel";
import { formatDateTime } from "@/lib/format";

export default function StudentAssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useApiData(
    () => Promise.all([assignmentsApi.getById(id), submissionsApi.getMineForAssignment(id)]).then(([assignment, submission]) => ({ assignment, submission })),
    [id]
  );

  if (isLoading) return <DetailSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const { assignment } = data;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={assignment.title} description={`${assignment.schoolClassName} · ${assignment.subjectName}`} />

      <Card>
        <CardHeader title="Assignment details" actions={<AssignmentStatusBadge status={assignment.status} />} />
        <CardBody className="flex flex-col gap-5">
          <p className="text-sm leading-6 whitespace-pre-wrap text-zinc-700">{assignment.description}</p>

          <dl className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <InfoItem icon={UserRound} label="Teacher" value={assignment.teacherName} />
            <InfoItem icon={CalendarClock} label="Deadline" value={formatDateTime(assignment.deadline)} />
            <InfoItem icon={Award} label="Maximum marks" value={String(assignment.maximumMarks)} />
            <InfoItem icon={RotateCcw} label="Late submissions" value={assignment.allowLateSubmissions ? "Allowed" : "Not allowed"} />
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Your submission" actions={<FileText className="h-4.5 w-4.5 text-zinc-400" aria-hidden="true" />} />
        <CardBody>
          <SubmissionPanel assignment={assignment} submission={data.submission} onChanged={refetch} />
        </CardBody>
      </Card>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: typeof CalendarClock; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 rounded-lg bg-zinc-100 p-1.5 text-zinc-500" aria-hidden="true">
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <div>
        <dt className="text-xs font-medium tracking-wide text-zinc-500 uppercase">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-zinc-900">{value}</dd>
      </div>
    </div>
  );
}
