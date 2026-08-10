"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AssignmentForm } from "@/components/teacher/AssignmentForm";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";

export default function TeacherAssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: assignment, isLoading, error, refetch } = useApiData(() => assignmentsApi.getById(id), [id]);

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (isLoading) return <LoadingState label="Loading assignment…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!assignment) return null;

  const handlePublish = async () => {
    setIsPublishing(true);
    setPublishError(null);
    try {
      await assignmentsApi.publish(assignment.id);
      setSuccessMessage("Assignment published - it is now visible to eligible students.");
      refetch();
    } catch (err) {
      setPublishError(err instanceof ApiError ? err.message : "Failed to publish assignment.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {successMessage && <Alert tone="success">{successMessage}</Alert>}
      {publishError && <Alert tone="error">{publishError}</Alert>}

      <Card>
        <CardHeader
          title={assignment.title}
          description={`${assignment.schoolClassName} · ${assignment.subjectName}`}
          actions={
            <>
              <Link href={`/teacher/assignments/${id}/submissions`}>
                <Button variant="secondary">View submissions</Button>
              </Link>
              {!isEditing && (
                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                  Edit
                </Button>
              )}
              {assignment.status === "Draft" && (
                <Button onClick={handlePublish} isLoading={isPublishing}>
                  Publish
                </Button>
              )}
              <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
                Delete
              </Button>
            </>
          }
        />
        <CardBody>
          {isEditing ? (
            <AssignmentForm
              mode="edit"
              assignment={assignment}
              submitLabel="Save changes"
              onCancel={() => setIsEditing(false)}
              onSubmit={async (values) => {
                await assignmentsApi.update(assignment.id, {
                  title: values.title,
                  description: values.description,
                  deadline: values.deadline,
                  maximumMarks: values.maximumMarks,
                  allowLateSubmissions: values.allowLateSubmissions,
                });
                setIsEditing(false);
                setSuccessMessage("Assignment updated.");
                refetch();
              }}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <AssignmentStatusBadge status={assignment.status} />
              </div>

              <p className="whitespace-pre-wrap text-sm text-slate-700">{assignment.description}</p>

              <dl className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem label="Deadline" value={formatDateTime(assignment.deadline)} />
                <InfoItem label="Maximum marks" value={String(assignment.maximumMarks)} />
                <InfoItem label="Late submissions" value={assignment.allowLateSubmissions ? "Allowed" : "Not allowed"} />
                {assignment.publishedAt && <InfoItem label="Published" value={formatDateTime(assignment.publishedAt)} />}
              </dl>
            </div>
          )}
        </CardBody>
      </Card>

      {isDeleteOpen && (
        <ConfirmDialog
          title="Delete assignment"
          message={`Are you sure you want to delete "${assignment.title}"? This cannot be undone. Assignments that already have submissions cannot be deleted.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setIsDeleteOpen(false)}
          onConfirm={async () => {
            await assignmentsApi.remove(assignment.id);
            router.push("/teacher/assignments");
          }}
        />
      )}
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">{value}</dd>
    </div>
  );
}
