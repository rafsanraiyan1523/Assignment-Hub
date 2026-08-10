"use client";

import Link from "next/link";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { formatDateTime } from "@/lib/format";

export default function AdminAssignmentsPage() {
  const { data: assignments, isLoading, error, refetch } = useApiData(() => assignmentsApi.getAll());

  return (
    <Card>
      <CardHeader title="Assignments" description="Every assignment created across all classes and teachers." />
      <CardBody>
        {isLoading && <LoadingState label="Loading assignments…" />}
        {error && <ErrorState message={error} onRetry={refetch} />}
        {!isLoading && !error && assignments && assignments.length === 0 && (
          <EmptyState title="No assignments found." />
        )}
        {!isLoading && !error && assignments && assignments.length > 0 && (
          <TableContainer>
            <thead>
              <tr>
                <Th>Title</Th>
                <Th>Class</Th>
                <Th>Subject</Th>
                <Th>Teacher</Th>
                <Th>Status</Th>
                <Th>Deadline</Th>
                <Th>Max Marks</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.map((assignment) => (
                <tr key={assignment.id}>
                  <Td className="font-medium text-slate-900">
                    <Link href={`/admin/assignments/${assignment.id}`} className="hover:text-blue-700 hover:underline">
                      {assignment.title}
                    </Link>
                  </Td>
                  <Td>{assignment.schoolClassName}</Td>
                  <Td>{assignment.subjectName}</Td>
                  <Td>{assignment.teacherName}</Td>
                  <Td>
                    <AssignmentStatusBadge status={assignment.status} />
                  </Td>
                  <Td className="text-slate-500">{formatDateTime(assignment.deadline)}</Td>
                  <Td>{assignment.maximumMarks}</Td>
                </tr>
              ))}
            </tbody>
          </TableContainer>
        )}
      </CardBody>
    </Card>
  );
}
