"use client";

import { useState } from "react";
import { UserPlus, GraduationCap } from "lucide-react";
import { studentEnrollmentsApi } from "@/lib/api/studentEnrollments";
import { usersApi } from "@/lib/api/users";
import { classesApi } from "@/lib/api/classes";
import { useApiData } from "@/lib/useApiData";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatDate } from "@/lib/format";
import { StudentEnrollmentFormModal } from "./StudentEnrollmentFormModal";
import type { StudentEnrollmentDto } from "@/lib/api/types";

export default function AdminStudentEnrollmentsPage() {
  const { data, isLoading, error, refetch } = useApiData(() =>
    Promise.all([studentEnrollmentsApi.getAll(), usersApi.getAll("Student"), classesApi.getAll()]).then(
      ([enrollments, students, classes]) => ({ enrollments, students, classes })
    )
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StudentEnrollmentDto | null>(null);
  const toast = useToast();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Student Enrollments"
        description="Enroll students into their class/course."
        actions={
          data && (
            <Button onClick={() => setIsCreateOpen(true)} disabled={data.students.length === 0}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Enroll student
            </Button>
          )
        }
      />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={3} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && data && data.enrollments.length === 0 && (
            <EmptyState icon={GraduationCap} title="No student enrollments found." description="Enroll a student into a class to get started." />
          )}
          {!isLoading && !error && data && data.enrollments.length > 0 && (
            <TableContainer>
              <thead>
                <tr>
                  <Th>Student</Th>
                  <Th>Class / Course</Th>
                  <Th>Enrolled</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {data.enrollments.map((enrollment) => (
                  <Tr key={enrollment.id}>
                    <Td className="font-medium text-zinc-900">{enrollment.studentName}</Td>
                    <Td>{enrollment.schoolClassName}</Td>
                    <Td className="text-zinc-500">{formatDate(enrollment.createdAt)}</Td>
                    <Td>
                      <div className="flex justify-end">
                        <Button variant="danger" size="sm" onClick={() => setDeleteTarget(enrollment)}>
                          Remove
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </TableContainer>
          )}
        </CardBody>
      </Card>

      {isCreateOpen && data && (
        <StudentEnrollmentFormModal
          students={data.students}
          classes={data.classes}
          onClose={() => setIsCreateOpen(false)}
          onSaved={() => {
            setIsCreateOpen(false);
            refetch();
            toast.success("Student enrolled.");
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Remove student enrollment"
          message={`Remove ${deleteTarget.studentName} from ${deleteTarget.schoolClassName}?`}
          confirmLabel="Remove"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            await studentEnrollmentsApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
            toast.success("Enrollment removed.");
          }}
        />
      )}
    </div>
  );
}
