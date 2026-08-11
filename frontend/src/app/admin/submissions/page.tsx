"use client";

import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { SubmissionStatusBadge } from "@/components/ui/Badge";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/lib/format";

export default function AdminSubmissionsPage() {
  const { data: submissions, isLoading, error, refetch } = useApiData(() => submissionsApi.getAll());

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Submissions" description="Every submission made across every assignment and class." />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={6} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && submissions && submissions.length === 0 && (
            <EmptyState icon={FileCheck2} title="No submissions found." description="Submissions will appear here once students start submitting." />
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
              <tbody>
                {submissions.map((submission) => (
                  <Tr key={submission.id}>
                    <Td className="font-medium text-zinc-900">
                      <Link
                        href={`/admin/assignments/${submission.assignmentId}/submissions`}
                        className="hover:text-indigo-700 hover:underline"
                      >
                        {submission.assignmentTitle}
                      </Link>
                    </Td>
                    <Td>{submission.studentName}</Td>
                    <Td className="text-zinc-500">{formatDateTime(submission.submittedAt)}</Td>
                    <Td>
                      <SubmissionStatusBadge status={submission.status} />
                    </Td>
                    <Td>{submission.marks === null ? "—" : submission.marks}</Td>
                    <Td className="max-w-xs truncate text-zinc-500">{submission.feedback || "—"}</Td>
                  </Tr>
                ))}
              </tbody>
            </TableContainer>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
