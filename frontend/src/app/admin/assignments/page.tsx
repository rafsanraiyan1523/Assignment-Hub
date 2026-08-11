"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { formatDateTime } from "@/lib/format";

export default function AdminAssignmentsPage() {
  const { data: assignments, isLoading, error, refetch } = useApiData(() => assignmentsApi.getAll());

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Assignments" description="Every assignment created across all classes and teachers." />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={6} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && assignments && assignments.length === 0 && (
            <EmptyState icon={ClipboardList} title="No assignments found." />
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
              <tbody>
                {assignments.map((assignment) => (
                  <Tr key={assignment.id}>
                    <Td className="font-medium text-zinc-900">
                      <Link href={`/admin/assignments/${assignment.id}`} className="hover:text-indigo-700 hover:underline">
                        {assignment.title}
                      </Link>
                    </Td>
                    <Td>{assignment.schoolClassName}</Td>
                    <Td>{assignment.subjectName}</Td>
                    <Td>{assignment.teacherName}</Td>
                    <Td>
                      <AssignmentStatusBadge status={assignment.status} />
                    </Td>
                    <Td className="text-zinc-500">{formatDateTime(assignment.deadline)}</Td>
                    <Td>{assignment.maximumMarks}</Td>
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
