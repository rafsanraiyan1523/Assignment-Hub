"use client";

import { useRouter } from "next/navigation";
import { teacherAssignmentsApi } from "@/lib/api/teacherAssignments";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { AssignmentForm } from "@/components/teacher/AssignmentForm";

export default function NewAssignmentPage() {
  const router = useRouter();
  const { data: teacherAssignments, isLoading, error, refetch } = useApiData(() => teacherAssignmentsApi.getAll());

  return (
    <Card>
      <CardHeader title="Create Assignment" description="New assignments always start as a Draft - publish them separately once ready." />
      <CardBody>
        {isLoading && <LoadingState label="Loading your teaching assignments…" />}
        {error && <ErrorState message={error} onRetry={refetch} />}
        {!isLoading && !error && (
          <AssignmentForm
            mode="create"
            teacherAssignments={teacherAssignments}
            submitLabel="Create assignment"
            onCancel={() => router.push("/teacher/assignments")}
            onSubmit={async (values) => {
              const created = await assignmentsApi.create({
                title: values.title,
                description: values.description,
                deadline: values.deadline,
                maximumMarks: values.maximumMarks,
                allowLateSubmissions: values.allowLateSubmissions,
                schoolClassId: values.schoolClassId!,
                subjectId: values.subjectId!,
              });
              router.push(`/teacher/assignments/${created.id}`);
            }}
          />
        )}
      </CardBody>
    </Card>
  );
}
