"use client";

import Link from "next/link";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { Badge, SubmissionStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { formatDateTime } from "@/lib/format";

export default function StudentAssignmentsPage() {
  const { data, isLoading, error, refetch } = useApiData(() =>
    Promise.all([assignmentsApi.getAll(), submissionsApi.getMine()]).then(([assignments, submissions]) => ({
      assignments,
      submissionByAssignmentId: new Map(submissions.map((s) => [s.assignmentId, s])),
    }))
  );

  return (
    <Card>
      <CardHeader title="Assignments" description="Published assignments for your class(es)." />
      <CardBody>
        {isLoading && <LoadingState label="Loading assignments…" />}
        {error && <ErrorState message={error} onRetry={refetch} />}
        {!isLoading && !error && data && data.assignments.length === 0 && (
          <EmptyState title="No assignments found." description="Your teachers haven't published any assignments yet." />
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
            <tbody className="divide-y divide-slate-100">
              {data.assignments.map((assignment) => {
                const submission = data.submissionByAssignmentId.get(assignment.id);
                return (
                  <tr key={assignment.id}>
                    <Td className="font-medium text-slate-900">
                      <Link href={`/student/assignments/${assignment.id}`} className="hover:text-blue-700 hover:underline">
                        {assignment.title}
                      </Link>
                    </Td>
                    <Td>{assignment.schoolClassName}</Td>
                    <Td>{assignment.subjectName}</Td>
                    <Td className="text-slate-500">{formatDateTime(assignment.deadline)}</Td>
                    <Td>{assignment.maximumMarks}</Td>
                    <Td>{submission ? <SubmissionStatusBadge status={submission.status} /> : <Badge>Not submitted</Badge>}</Td>
                  </tr>
                );
              })}
            </tbody>
          </TableContainer>
        )}
      </CardBody>
    </Card>
  );
}
