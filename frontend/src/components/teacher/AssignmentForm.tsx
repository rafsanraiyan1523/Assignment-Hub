"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { toDateTimeLocalValue } from "@/lib/format";
import type { AssignmentDto, TeacherAssignmentDto } from "@/lib/api/types";

export interface AssignmentFormValues {
  title: string;
  description: string;
  deadline: string;
  maximumMarks: number;
  allowLateSubmissions: boolean;
  schoolClassId?: string;
  subjectId?: string;
}

interface FieldErrors {
  title?: string;
  description?: string;
  deadline?: string;
  maximumMarks?: string;
  schoolClassId?: string;
  subjectId?: string;
}

export function AssignmentForm({
  mode,
  assignment,
  teacherAssignments,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  mode: "create" | "edit";
  /** Existing assignment when editing (used to prefill and to show the fixed class/subject). */
  assignment?: AssignmentDto;
  /** The teacher's own teacher-assignments - used to populate Class/Subject choices when creating. */
  teacherAssignments?: TeacherAssignmentDto[];
  submitLabel: string;
  onSubmit: (values: AssignmentFormValues) => Promise<unknown>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(assignment?.title ?? "");
  const [description, setDescription] = useState(assignment?.description ?? "");
  const [deadline, setDeadline] = useState(assignment ? toDateTimeLocalValue(assignment.deadline) : "");
  const [maximumMarks, setMaximumMarks] = useState(assignment ? String(assignment.maximumMarks) : "100");
  const [allowLateSubmissions, setAllowLateSubmissions] = useState(assignment?.allowLateSubmissions ?? false);
  const [schoolClassId, setSchoolClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const classOptions = useMemo(() => {
    const seen = new Map<string, string>();
    teacherAssignments?.forEach((ta) => seen.set(ta.schoolClassId, ta.schoolClassName));
    return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
  }, [teacherAssignments]);

  const subjectOptions = useMemo(() => {
    if (!schoolClassId) return [];
    return (teacherAssignments ?? [])
      .filter((ta) => ta.schoolClassId === schoolClassId)
      .map((ta) => ({ value: ta.subjectId, label: ta.subjectName }));
  }, [teacherAssignments, schoolClassId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const next: FieldErrors = {};
    if (!title.trim()) next.title = "Title is required.";
    if (!description.trim()) next.description = "Description is required.";
    if (!deadline) next.deadline = "Deadline is required.";
    else if (mode === "create" && new Date(deadline).getTime() <= Date.now()) {
      next.deadline = "Deadline must be in the future.";
    }
    const marksNumber = Number(maximumMarks);
    if (!maximumMarks || Number.isNaN(marksNumber) || marksNumber < 1 || marksNumber > 1000) {
      next.maximumMarks = "Enter a whole number between 1 and 1000.";
    }
    if (mode === "create") {
      if (!schoolClassId) next.schoolClassId = "Select a class.";
      if (!subjectId) next.subjectId = "Select a subject.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setFormError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        title,
        description,
        deadline: new Date(deadline).toISOString(),
        maximumMarks: marksNumber,
        allowLateSubmissions,
        schoolClassId: mode === "create" ? schoolClassId : undefined,
        subjectId: mode === "create" ? subjectId : undefined,
      });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {formError && <Alert tone="error">{formError}</Alert>}

      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} required />

      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        error={errors.description}
        required
        rows={5}
      />

      {mode === "create" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Class / Course"
            value={schoolClassId}
            onChange={(e) => {
              setSchoolClassId(e.target.value);
              setSubjectId("");
            }}
            error={errors.schoolClassId}
            placeholder="Select a class"
            options={classOptions}
            hint={classOptions.length === 0 ? "You have no teacher assignments yet - ask an Admin to assign you to a class and subject." : undefined}
            required
          />
          <Select
            label="Subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            error={errors.subjectId}
            placeholder={schoolClassId ? "Select a subject" : "Select a class first"}
            options={subjectOptions}
            disabled={!schoolClassId}
            required
          />
        </div>
      ) : (
        assignment && (
          <div className="grid grid-cols-1 gap-4 rounded-md bg-slate-50 p-3 text-sm sm:grid-cols-2">
            <div>
              <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">Class / Course</span>
              <span className="text-slate-700">{assignment.schoolClassName}</span>
            </div>
            <div>
              <span className="block text-xs font-medium uppercase tracking-wide text-slate-500">Subject</span>
              <span className="text-slate-700">{assignment.subjectName}</span>
            </div>
            <p className="col-span-full text-xs text-slate-500">
              Class and subject cannot be changed after an assignment is created.
            </p>
          </div>
        )
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Deadline"
          type="datetime-local"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          error={errors.deadline}
          required
        />
        <Input
          label="Maximum Marks"
          type="number"
          min={1}
          max={1000}
          value={maximumMarks}
          onChange={(e) => setMaximumMarks(e.target.value)}
          error={errors.maximumMarks}
          required
        />
      </div>

      <Checkbox
        label="Allow late submissions"
        hint="If checked, students may still submit after the deadline (recorded as Late)."
        checked={allowLateSubmissions}
        onChange={(e) => setAllowLateSubmissions(e.target.checked)}
      />

      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
