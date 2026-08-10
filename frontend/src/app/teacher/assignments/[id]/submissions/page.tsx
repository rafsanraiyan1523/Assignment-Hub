"use client";

import { use, useState } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { Alert } from "@/components/ui/Alert";
import { SubmissionsTable } from "@/components/submissions/SubmissionsTable";
import { ReviewSubmissionModal } from "@/components/teacher/ReviewSubmissionModal";
import type { SubmissionDto } from "@/lib/api/types";

export default function TeacherAssignmentSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, error, refetch } = useApiData(
    () => Promise.all([assignmentsApi.getById(id), submissionsApi.getForAssignment(id)]).then(([assignment, submissions]) => ({ assignment, submissions })),
    [id]
  );
  const [reviewTarget, setReviewTarget] = useState<SubmissionDto | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (isLoading) return <LoadingState label="Loading submissions…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-4">
      {successMessage && <Alert tone="success">{successMessage}</Alert>}

      <Card>
        <CardHeader
          title={`Submissions: ${data.assignment.title}`}
          description={`${data.assignment.schoolClassName} · ${data.assignment.subjectName} · ${data.submissions.length} submission${data.submissions.length === 1 ? "" : "s"} received`}
        />
        <CardBody>
          <SubmissionsTable
            submissions={data.submissions}
            maximumMarks={data.assignment.maximumMarks}
            onReview={(submission) => {
              setSuccessMessage(null);
              setReviewTarget(submission);
            }}
          />
        </CardBody>
      </Card>

      {reviewTarget && (
        <ReviewSubmissionModal
          submission={reviewTarget}
          maximumMarks={data.assignment.maximumMarks}
          onClose={() => setReviewTarget(null)}
          onSaved={() => {
            setReviewTarget(null);
            setSuccessMessage(`Review saved for ${reviewTarget.studentName}.`);
            refetch();
          }}
        />
      )}
    </div>
  );
}
