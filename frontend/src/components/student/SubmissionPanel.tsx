"use client";

import { useState, type FormEvent } from "react";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { SubmissionStatusBadge } from "@/components/ui/Badge";
import { submissionsApi } from "@/lib/api/submissions";
import { ApiError } from "@/lib/api/client";
import { formatDateTime, isPastDeadline } from "@/lib/format";
import type { AssignmentDto, SubmissionDto } from "@/lib/api/types";

export function SubmissionPanel({
  assignment,
  submission,
  onChanged,
}: {
  assignment: AssignmentDto;
  submission: SubmissionDto | null;
  onChanged: () => void;
}) {
  const pastDeadline = isPastDeadline(assignment.deadline);
  const hasSubmission = submission !== null;

  const canCreate = !hasSubmission && (!pastDeadline || assignment.allowLateSubmissions);
  const canUpdate = hasSubmission && !pastDeadline;
  const isReadOnly = hasSubmission && !canUpdate;

  const [content, setContent] = useState(submission?.content ?? "");
  const [contentError, setContentError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    if (!content.trim()) {
      setContentError("Enter your answer before submitting.");
      return;
    }
    setContentError(undefined);
    setFormError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      if (hasSubmission) {
        await submissionsApi.updateMine(assignment.id, { content });
        setSuccessMessage("Your submission has been updated.");
      } else {
        await submissionsApi.create(assignment.id, { content });
        setSuccessMessage("Your submission has been recorded.");
      }
      onChanged();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {hasSubmission && (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Status</dt>
            <dd className="mt-1">
              <SubmissionStatusBadge status={submission.status} />
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Submitted</dt>
            <dd className="mt-0.5 text-sm text-slate-900">{formatDateTime(submission.submittedAt)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Marks</dt>
            <dd className="mt-0.5 text-sm text-slate-900">
              {submission.marks === null ? "Not yet graded" : `${submission.marks} / ${assignment.maximumMarks}`}
            </dd>
          </div>
        </dl>
      )}

      {hasSubmission && submission.feedback && (
        <div className="rounded-md border border-purple-200 bg-purple-50 p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-purple-700">Teacher feedback</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-purple-900">{submission.feedback}</p>
        </div>
      )}

      {successMessage && <Alert tone="success">{successMessage}</Alert>}

      {!canCreate && !hasSubmission && (
        <Alert tone="info">
          The deadline for this assignment has passed and late submissions are not allowed, so you can no longer
          submit an answer.
        </Alert>
      )}

      {isReadOnly && (
        <Alert tone="info">The deadline has passed, so your submission can no longer be updated.</Alert>
      )}

      {(canCreate || canUpdate) && (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          {formError && <Alert tone="error">{formError}</Alert>}
          <Textarea
            label="Your answer"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            error={contentError}
            rows={8}
            required
          />
          <div>
            <Button type="submit" isLoading={isSubmitting}>
              {hasSubmission ? "Update submission" : "Submit answer"}
            </Button>
          </div>
        </form>
      )}

      {isReadOnly && (
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">Your answer</p>
          <p className="whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            {submission!.content}
          </p>
        </div>
      )}
    </div>
  );
}
