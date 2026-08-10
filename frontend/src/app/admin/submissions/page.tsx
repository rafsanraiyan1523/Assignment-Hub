"use client";

import Link from "next/link";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { SubmissionStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { formatDateTime } from "@/lib/format";

export default function AdminSubmissionsPage() {
  const { data: submissions, isLoading, error, refetch } = useApiData(() => submissionsApi.getAll());

  return (
    <Card>
      <CardHeader title="Submissions" description="Every submission made across every assignment and class." />
      <CardBody>
        {isLoading && <LoadingState label="Loading submissions…" />}
        {error && <ErrorState message={error} onRetry={refetch} />}
        {!isLoading && !error && submissions && submissions.length === 0 && (
          <EmptyState title="No submissions found." description="Submissions will appear here once students start submitting." />
        )}
        {!isLoading && !error && submissions && submissions.length > 0 && (
          <TableContainer>
            <thead>
              <tr>
                <Th>Assignment</Th>
                <Th>Student</Th>
                <Th>Submitted</Th>
                <Th>Status</Th>
                <Th>Marks</Th>
                <Th>Feedback</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.map((submission) => (
                <tr key={submission.id}>
                  <Td className="font-medium text-slate-900">
                    <Link
                      href={`/admin/assignments/${submission.assignmentId}/submissions`}
                      className="hover:text-blue-700 hover:underline"
                    >
                      {submission.assignmentTitle}
                    </Link>
                  </Td>
                  <Td>{submission.studentName}</Td>
                  <Td className="text-slate-500">{formatDateTime(submission.submittedAt)}</Td>
                  <Td>
                    <SubmissionStatusBadge status={submission.status} />
                  </Td>
                  <Td>{submission.marks === null ? "—" : submission.marks}</Td>
                  <Td className="max-w-xs truncate text-slate-500">{submission.feedback || "—"}</Td>
                </tr>
              ))}
            </tbody>
          </TableContainer>
        )}
      </CardBody>
    </Card>
  );
}
