"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { Badge, SubmissionStatusBadge } from "@/components/ui/Badge";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/lib/format";

export default function StudentAssignmentsPage() {
  const { data, isLoading, error, refetch } = useApiData(() =>
    Promise.all([assignmentsApi.getAll(), submissionsApi.getMine()]).then(([assignments, submissions]) => ({
      assignments,
      submissionByAssignmentId: new Map(submissions.map((s) => [s.assignmentId, s])),
    }))
  );

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Assignments" description="Published assignments for your class(es)." />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={6} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && data && data.assignments.length === 0 && (
            <EmptyState icon={ClipboardList} title="No assignments found." description="Your teachers haven't published any assignments yet." />
          )}
          {!isLoading && !error && data && data.assignments.length > 0 && (
            <TableContainer>
              <thead>
                <tr>
                  <Th>Title</Th>
                  <Th>Class</Th>
                  <Th>Subject</Th>
                  <Th>Deadline</Th>
                  <Th>Max Marks</Th>
                  <Th>My Status</Th>
                </tr>
              </thead>
              <tbody>
                {data.assignments.map((assignment) => {
                  const submission = data.submissionByAssignmentId.get(assignment.id);
                  return (
                    <Tr key={assignment.id}>
                      <Td className="font-medium text-zinc-900">
                        <Link href={`/student/assignments/${assignment.id}`} className="hover:text-indigo-700 hover:underline">
                          {assignment.title}
                        </Link>
                      </Td>
                      <Td>{assignment.schoolClassName}</Td>
                      <Td>{assignment.subjectName}</Td>
                      <Td className="text-zinc-500">{formatDateTime(assignment.deadline)}</Td>
                      <Td>{assignment.maximumMarks}</Td>
                      <Td>{submission ? <SubmissionStatusBadge status={submission.status} /> : <Badge dot={false}>Not submitted</Badge>}</Td>
                    </Tr>
                  );
                })}
              </tbody>
            </TableContainer>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
