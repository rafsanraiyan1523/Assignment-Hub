"use client";

import { use } from "react";
import Link from "next/link";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";

export default function AdminAssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: assignment, isLoading, error, refetch } = useApiData(() => assignmentsApi.getById(id), [id]);

  if (isLoading) return <LoadingState label="Loading assignment…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!assignment) return null;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader
          title={assignment.title}
          description={`${assignment.schoolClassName} · ${assignment.subjectName}`}
          actions={
            <Link href={`/admin/assignments/${id}/submissions`}>
              <Button variant="secondary">View submissions</Button>
            </Link>
          }
        />
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <AssignmentStatusBadge status={assignment.status} />
          </div>

          <p className="whitespace-pre-wrap text-sm text-slate-700">{assignment.description}</p>

          <dl className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem label="Teacher" value={assignment.teacherName} />
            <InfoItem label="Class / Course" value={assignment.schoolClassName} />
            <InfoItem label="Subject" value={assignment.subjectName} />
            <InfoItem label="Deadline" value={formatDateTime(assignment.deadline)} />
            <InfoItem label="Maximum marks" value={String(assignment.maximumMarks)} />
            <InfoItem label="Late submissions" value={assignment.allowLateSubmissions ? "Allowed" : "Not allowed"} />
            {assignment.publishedAt && <InfoItem label="Published" value={formatDateTime(assignment.publishedAt)} />}
          </dl>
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
