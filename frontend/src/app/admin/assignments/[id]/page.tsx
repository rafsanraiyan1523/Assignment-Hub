"use client";

import { use } from "react";
import Link from "next/link";
import { CalendarClock, Award, RotateCcw, UserRound, Building2, BookOpen, Send, FileCheck2 } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";

export default function AdminAssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: assignment, isLoading, error, refetch } = useApiData(() => assignmentsApi.getById(id), [id]);

  if (isLoading) return <DetailSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!assignment) return null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={assignment.title}
        description={`${assignment.schoolClassName} · ${assignment.subjectName}`}
        actions={
          <Link href={`/admin/assignments/${id}/submissions`}>
            <Button variant="secondary">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              View submissions
            </Button>
          </Link>
        }
      />

      <Card>
        <CardHeader title="Assignment details" actions={<AssignmentStatusBadge status={assignment.status} />} />
        <CardBody className="flex flex-col gap-5">
          <p className="text-sm leading-6 whitespace-pre-wrap text-zinc-700">{assignment.description}</p>

          <dl className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
            <InfoItem icon={UserRound} label="Teacher" value={assignment.teacherName} />
            <InfoItem icon={Building2} label="Class / Course" value={assignment.schoolClassName} />
            <InfoItem icon={BookOpen} label="Subject" value={assignment.subjectName} />
            <InfoItem icon={CalendarClock} label="Deadline" value={formatDateTime(assignment.deadline)} />
            <InfoItem icon={Award} label="Maximum marks" value={String(assignment.maximumMarks)} />
            <InfoItem icon={RotateCcw} label="Late submissions" value={assignment.allowLateSubmissions ? "Allowed" : "Not allowed"} />
            {assignment.publishedAt && <InfoItem icon={Send} label="Published" value={formatDateTime(assignment.publishedAt)} />}
          </dl>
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
