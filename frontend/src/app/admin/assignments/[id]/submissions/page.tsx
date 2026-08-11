"use client";

import { use } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { SubmissionsTable } from "@/components/submissions/SubmissionsTable";

export default function AdminAssignmentSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useApiData(
    () => Promise.all([assignmentsApi.getById(id), submissionsApi.getForAssignment(id)]).then(([assignment, submissions]) => ({ assignment, submissions })),
    [id]
  );

  if (isLoading) return <DetailSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={`Submissions: ${data.assignment.title}`}
        description={`${data.assignment.schoolClassName} · ${data.assignment.subjectName} · ${data.submissions.length} submission${data.submissions.length === 1 ? "" : "s"} received`}
      />
      <Card>
        <CardBody>
          <SubmissionsTable submissions={data.submissions} maximumMarks={data.assignment.maximumMarks} />
        </CardBody>
      </Card>
    </div>
  );
}
