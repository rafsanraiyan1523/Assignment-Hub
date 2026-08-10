"use client";

import { use } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { SubmissionsTable } from "@/components/submissions/SubmissionsTable";

export default function AdminAssignmentSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useApiData(
    () => Promise.all([assignmentsApi.getById(id), submissionsApi.getForAssignment(id)]).then(([assignment, submissions]) => ({ assignment, submissions })),
    [id]
  );

  if (isLoading) return <LoadingState label="Loading submissions…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <Card>
      <CardHeader title={`Submissions: ${data.assignment.title}`} description={`${data.assignment.schoolClassName} · ${data.assignment.subjectName}`} />
      <CardBody>
        <SubmissionsTable submissions={data.submissions} maximumMarks={data.assignment.maximumMarks} />
      </CardBody>
    </Card>
  );
}
