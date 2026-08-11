"use client";

import { useState, type FormEvent } from "react";
import { Award, Clock, MessageSquareText, Send } from "lucide-react";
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
  const isReviewed = submission?.status === "Reviewed";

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
    <div className="flex flex-col gap-5">
      {hasSubmission && (
        <div className="grid grid-cols-1 gap-4 rounded-xl bg-zinc-50 p-4 sm:grid-cols-3">
          <StatusItem label="Status">
            <SubmissionStatusBadge status={submission.status} />
          </StatusItem>
          <StatusItem label="Submitted" icon={Clock}>
            {formatDateTime(submission.submittedAt)}
          </StatusItem>
          <StatusItem label="Marks" icon={Award}>
            {submission.marks === null ? (
              <span className="text-zinc-400">Not yet graded</span>
            ) : (
              <span className="font-semibold text-emerald-700">
                {submission.marks} / {assignment.maximumMarks}
              </span>
            )}
          </StatusItem>
        </div>
      )}

      {hasSubmission && submission.feedback && (
        <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-violet-700 uppercase">
            <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
            Teacher feedback
          </p>
          <p className="mt-1.5 whitespace-pre-wrap text-sm text-violet-950">{submission.feedback}</p>
        </div>
      )}

      {successMessage && <Alert tone="success">{successMessage}</Alert>}

      {!canCreate && !hasSubmission && (
        <Alert tone="info">
          The deadline for this assignment has passed and late submissions are not allowed, so you can no longer
          submit an answer.
        </Alert>
      )}

      {isReadOnly && !isReviewed && (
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
            placeholder="Write or paste your answer here…"
            required
          />
          <div>
            <Button type="submit" isLoading={isSubmitting}>
              {!isSubmitting && <Send className="h-4 w-4" aria-hidden="true" />}
              {hasSubmission ? "Update submission" : "Submit answer"}
            </Button>
          </div>
        </form>
      )}

      {isReadOnly && (
        <div>
          <p className="mb-1.5 text-xs font-medium tracking-wide text-zinc-500 uppercase">Your answer</p>
          <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm whitespace-pre-wrap text-zinc-700">
            {submission!.content}
          </p>
        </div>
      )}
    </div>
  );
}

function StatusItem({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon?: typeof Clock;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-zinc-500 uppercase">
        {Icon && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
        {label}
      </dt>
      <dd className="mt-1 text-sm text-zinc-900">{children}</dd>
    </div>
  );
}
