"use client";

import Link from "next/link";
import { ClipboardList, Plus } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { submissionsApi } from "@/lib/api/submissions";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/lib/format";

export default function TeacherAssignmentsPage() {
  const { data: assignments, isLoading, error, refetch } = useApiData(async () => {
    const list = await assignmentsApi.getAll();
    const counts = await Promise.all(list.map((a) => submissionsApi.getForAssignment(a.id).then((s) => s.length)));
    return list.map((assignment, index) => ({ assignment, submissionCount: counts[index] }));
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="My Assignments"
        description="Assignments you have created, across every class and subject you teach."
        actions={
          <Link href="/teacher/assignments/new">
            <Button>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create assignment
            </Button>
          </Link>
        }
      />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={7} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && assignments && assignments.length === 0 && (
            <EmptyState
              icon={ClipboardList}
              title="No assignments yet."
              description="Create your first assignment to get started."
              action={
                <Link href="/teacher/assignments/new">
                  <Button size="sm">Create assignment</Button>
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
              <tbody>
                {assignments.map(({ assignment, submissionCount }) => (
                  <Tr key={assignment.id}>
                    <Td className="font-medium text-zinc-900">
                      <Link href={`/teacher/assignments/${assignment.id}`} className="hover:text-indigo-700 hover:underline">
                        {assignment.title}
                      </Link>
                    </Td>
                    <Td>{assignment.schoolClassName}</Td>
                    <Td>{assignment.subjectName}</Td>
                    <Td>
                      <AssignmentStatusBadge status={assignment.status} />
                    </Td>
                    <Td className="text-zinc-500">{formatDateTime(assignment.deadline)}</Td>
                    <Td>{assignment.maximumMarks}</Td>
                    <Td>{submissionCount}</Td>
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
