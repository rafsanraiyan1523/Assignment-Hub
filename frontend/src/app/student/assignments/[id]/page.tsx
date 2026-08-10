"use client";

import { use } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { SubmissionPanel } from "@/components/student/SubmissionPanel";
import { formatDateTime } from "@/lib/format";

export default function StudentAssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useApiData(
    () => Promise.all([assignmentsApi.getById(id), submissionsApi.getMineForAssignment(id)]).then(([assignment, submission]) => ({ assignment, submission })),
    [id]
  );

  if (isLoading) return <LoadingState label="Loading assignment…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  const { assignment } = data;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader title={assignment.title} description={`${assignment.schoolClassName} · ${assignment.subjectName}`} />
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <AssignmentStatusBadge status={assignment.status} />
          </div>

          <p className="whitespace-pre-wrap text-sm text-slate-700">{assignment.description}</p>

          <dl className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem label="Teacher" value={assignment.teacherName} />
            <InfoItem label="Deadline" value={formatDateTime(assignment.deadline)} />
            <InfoItem label="Maximum marks" value={String(assignment.maximumMarks)} />
            <InfoItem label="Late submissions" value={assignment.allowLateSubmissions ? "Allowed" : "Not allowed"} />
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Your Submission" />
        <CardBody>
          <SubmissionPanel assignment={assignment} submission={data.submission} onChanged={refetch} />
        </CardBody>
      </Card>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">{value}</dd>
    </div>
  );
}
