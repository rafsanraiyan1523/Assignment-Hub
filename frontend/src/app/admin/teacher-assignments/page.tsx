"use client";

import { useState } from "react";
import { teacherAssignmentsApi } from "@/lib/api/teacherAssignments";
import { usersApi } from "@/lib/api/users";
import { classesApi } from "@/lib/api/classes";
import { subjectsApi } from "@/lib/api/subjects";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatDate } from "@/lib/format";
import { TeacherAssignmentFormModal } from "./TeacherAssignmentFormModal";
import type { TeacherAssignmentDto } from "@/lib/api/types";

export default function AdminTeacherAssignmentsPage() {
  const { data, isLoading, error, refetch } = useApiData(() =>
    Promise.all([teacherAssignmentsApi.getAll(), usersApi.getAll("Teacher"), classesApi.getAll(), subjectsApi.getAll()]).then(
      ([assignments, teachers, classes, subjects]) => ({ assignments, teachers, classes, subjects })
    )
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeacherAssignmentDto | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader
          title="Teacher Assignments"
          description="Assign teachers to teach a subject within a class."
          actions={
            data && (
              <Button onClick={() => setIsCreateOpen(true)} disabled={data.teachers.length === 0}>
                Assign teacher
              </Button>
            )
          }
        />
        <CardBody>
          {isLoading && <LoadingState label="Loading teacher assignments…" />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && data && data.assignments.length === 0 && (
            <EmptyState title="No teacher assignments found." description="Assign a teacher to a class and subject to get started." />
          )}
          {!isLoading && !error && data && data.assignments.length > 0 && (
            <TableContainer>
              <thead>
                <tr>
                  <Th>Teacher</Th>
                  <Th>Class / Course</Th>
                  <Th>Subject</Th>
                  <Th>Assigned</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <Td className="font-medium text-slate-900">{assignment.teacherName}</Td>
                    <Td>{assignment.schoolClassName}</Td>
                    <Td>{assignment.subjectName}</Td>
                    <Td className="text-slate-500">{formatDate(assignment.createdAt)}</Td>
                    <Td>
                      <div className="flex justify-end">
                        <Button variant="danger" size="sm" onClick={() => setDeleteTarget(assignment)}>
                          Remove
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
          )}
        </CardBody>
      </Card>

      {isCreateOpen && data && (
        <TeacherAssignmentFormModal
          teachers={data.teachers}
          classes={data.classes}
          subjects={data.subjects}
          onClose={() => setIsCreateOpen(false)}
          onSaved={() => {
            setIsCreateOpen(false);
            refetch();
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Remove teacher assignment"
          message={`Remove ${deleteTarget.teacherName} from teaching ${deleteTarget.subjectName} in ${deleteTarget.schoolClassName}?`}
          confirmLabel="Remove"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            await teacherAssignmentsApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
