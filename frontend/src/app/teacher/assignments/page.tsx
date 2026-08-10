"use client";

import Link from "next/link";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { formatDateTime } from "@/lib/format";

export default function TeacherAssignmentsPage() {
  const { data: assignments, isLoading, error, refetch } = useApiData(async () => {
    const list = await assignmentsApi.getAll();
    const counts = await Promise.all(list.map((a) => submissionsApi.getForAssignment(a.id).then((s) => s.length)));
    return list.map((assignment, index) => ({ assignment, submissionCount: counts[index] }));
  });

  return (
    <Card>
      <CardHeader
        title="My Assignments"
        description="Assignments you have created, across every class and subject you teach."
        actions={
          <Link href="/teacher/assignments/new">
            <Button>Create assignment</Button>
          </Link>
        }
      />
      <CardBody>
        {isLoading && <LoadingState label="Loading your assignments…" />}
        {error && <ErrorState message={error} onRetry={refetch} />}
        {!isLoading && !error && assignments && assignments.length === 0 && (
          <EmptyState
            title="No assignments yet."
            description="Create your first assignment to get started."
            action={
              <Link href="/teacher/assignments/new">
                <Button>Create assignment</Button>
              </Link>
            }
          />
        )}
        {!isLoading && !error && assignments && assignments.length > 0 && (
          <TableContainer>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Class</Th>
                <Th>Subject</Th>
                <Th>Status</Th>
                <Th>Deadline</Th>
                <Th>Max Marks</Th>
                <Th>Submissions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map(({ assignment, submissionCount }) => (
                <tr key={assignment.id}>
                  <Td className="font-medium text-slate-900">
                    <Link href={`/teacher/assignments/${assignment.id}`} className="hover:text-blue-700 hover:underline">
                      {assignment.title}
                    </Link>
                  </Td>
                  <Td>{assignment.schoolClassName}</Td>
                  <Td>{assignment.subjectName}</Td>
                  <Td>
                    <AssignmentStatusBadge status={assignment.status} />
                  </Td>
                  <Td className="text-slate-500">{formatDateTime(assignment.deadline)}</Td>
                  <Td>{assignment.maximumMarks}</Td>
                  <Td>{submissionCount}</Td>
                </tr>
              ))}
            </tbody>
          </TableContainer>
        )}
      </CardBody>
    </Card>
  );
}
