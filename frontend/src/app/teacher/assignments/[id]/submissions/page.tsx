"use client";

import { use, useState } from "react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { SubmissionsTable } from "@/components/submissions/SubmissionsTable";
import { ReviewSubmissionModal } from "@/components/teacher/ReviewSubmissionModal";
import type { SubmissionDto } from "@/lib/api/types";

export default function TeacherAssignmentSubmissionsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const toast = useToast();
  const { data, isLoading, error, refetch } = useApiData(
    () => Promise.all([assignmentsApi.getById(id), submissionsApi.getForAssignment(id)]).then(([assignment, submissions]) => ({ assignment, submissions })),
    [id]
  );
  const [reviewTarget, setReviewTarget] = useState<SubmissionDto | null>(null);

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
          <SubmissionsTable
            submissions={data.submissions}
            maximumMarks={data.assignment.maximumMarks}
            onReview={(submission) => setReviewTarget(submission)}
          />
        </CardBody>
      </Card>

      {reviewTarget && (
        <ReviewSubmissionModal
          submission={reviewTarget}
          maximumMarks={data.assignment.maximumMarks}
          onClose={() => setReviewTarget(null)}
          onSaved={() => {
            const studentName = reviewTarget.studentName;
            setReviewTarget(null);
            refetch();
            toast.success(`Review saved for ${studentName}.`);
          }}
        />
      )}
    </div>
  );
}
