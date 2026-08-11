"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { submissionsApi } from "@/lib/api/submissions";
import { ApiError } from "@/lib/api/client";
import { formatDateTime } from "@/lib/format";
import type { SubmissionDto, SubmissionStatus } from "@/lib/api/types";

const STATUS_OPTIONS: { value: SubmissionStatus; label: string }[] = [
  { value: "Submitted", label: "Submitted" },
  { value: "Late", label: "Late" },
  { value: "Reviewed", label: "Reviewed" },
];

export function ReviewSubmissionModal({
  submission,
  maximumMarks,
  onClose,
  onSaved,
}: {
  submission: SubmissionDto;
  maximumMarks: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [marks, setMarks] = useState(submission.marks !== null ? String(submission.marks) : "");
  const [feedback, setFeedback] = useState(submission.feedback ?? "");
  const [status, setStatus] = useState<SubmissionStatus>(submission.status);
  const [marksError, setMarksError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    let marksValue: number | null = null;
    if (marks.trim() !== "") {
      marksValue = Number(marks);
      if (Number.isNaN(marksValue) || marksValue < 0) {
        setMarksError("Marks must be a non-negative number.");
        return;
      }
      if (marksValue > maximumMarks) {
        setMarksError(`Marks cannot exceed the maximum of ${maximumMarks}.`);
        return;
      }
    }
    setMarksError(undefined);
    setFormError(null);
    setIsSubmitting(true);

    try {
      await submissionsApi.review(submission.id, {
        marks: marksValue,
        feedback: feedback.trim() ? feedback : null,
        status,
      });
      onSaved();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={`Review submission — ${submission.studentName}`} onClose={onClose} widthClassName="max-w-xl">
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm">
          <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
            Submitted {formatDateTime(submission.submittedAt)}
          </p>
          <p className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap text-zinc-700">{submission.content}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {formError && <Alert tone="error">{formError}</Alert>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Marks"
              type="number"
              min={0}
              max={maximumMarks}
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              error={marksError}
              hint={`Out of ${maximumMarks}.`}
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
              options={STATUS_OPTIONS}
            />
          </div>

          <Textarea
            label="Feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={4}
            placeholder="Share what the student did well and what to improve…"
          />

          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Save review
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
