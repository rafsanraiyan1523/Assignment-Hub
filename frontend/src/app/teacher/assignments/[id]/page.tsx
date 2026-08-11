"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarClock, Award, RotateCcw, FileCheck2, Pencil, Trash2, Send } from "lucide-react";
import { assignmentsApi } from "@/lib/api/assignments";
import { useApiData } from "@/lib/useApiData";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { AssignmentStatusBadge } from "@/components/ui/Badge";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { AssignmentForm } from "@/components/teacher/AssignmentForm";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";

export default function TeacherAssignmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const toast = useToast();
  const { data: assignment, isLoading, error, refetch } = useApiData(() => assignmentsApi.getById(id), [id]);

  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  if (isLoading) return <DetailSkeleton />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!assignment) return null;

  const handlePublish = async () => {
    setIsPublishing(true);
    setPublishError(null);
    try {
      await assignmentsApi.publish(assignment.id);
      toast.success("Assignment published — it is now visible to eligible students.");
      refetch();
    } catch (err) {
      setPublishError(err instanceof ApiError ? err.message : "Failed to publish assignment.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={assignment.title}
        description={`${assignment.schoolClassName} · ${assignment.subjectName}`}
        actions={
          <>
            <Link href={`/teacher/assignments/${id}/submissions`}>
              <Button variant="secondary">
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                View submissions
              </Button>
            </Link>
            {!isEditing && (
              <Button variant="secondary" onClick={() => setIsEditing(true)}>
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit
              </Button>
            )}
            {assignment.status === "Draft" && (
              <Button onClick={handlePublish} isLoading={isPublishing}>
                {!isPublishing && <Send className="h-4 w-4" aria-hidden="true" />}
                Publish
              </Button>
            )}
            <Button variant="danger" onClick={() => setIsDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </>
        }
      />

      {publishError && <Alert tone="error">{publishError}</Alert>}

      <Card>
        <CardHeader title={isEditing ? "Edit assignment" : "Assignment details"} actions={<AssignmentStatusBadge status={assignment.status} />} />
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
                toast.success("Assignment updated.");
                refetch();
              }}
            />
          ) : (
            <div className="flex flex-col gap-5">
              <p className="text-sm leading-6 whitespace-pre-wrap text-zinc-700">{assignment.description}</p>

              <dl className="grid grid-cols-1 gap-5 border-t border-zinc-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
                <InfoItem icon={CalendarClock} label="Deadline" value={formatDateTime(assignment.deadline)} />
                <InfoItem icon={Award} label="Maximum marks" value={String(assignment.maximumMarks)} />
                <InfoItem icon={RotateCcw} label="Late submissions" value={assignment.allowLateSubmissions ? "Allowed" : "Not allowed"} />
                {assignment.publishedAt && (
                  <InfoItem icon={Send} label="Published" value={formatDateTime(assignment.publishedAt)} />
                )}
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
            toast.success("Assignment deleted.");
            router.push("/teacher/assignments");
          }}
        />
      )}
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: typeof CalendarClock; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 rounded-lg bg-zinc-100 p-1.5 text-zinc-500" aria-hidden="true">
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <div>
        <dt className="text-xs font-medium tracking-wide text-zinc-500 uppercase">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-zinc-900">{value}</dd>
      </div>
    </div>
  );
}
