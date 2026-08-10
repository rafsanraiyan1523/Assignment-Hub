"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { teacherAssignmentsApi } from "@/lib/api/teacherAssignments";
import { ApiError } from "@/lib/api/client";
import type { ClassDto, SubjectDto, UserDto } from "@/lib/api/types";

export function TeacherAssignmentFormModal({
  teachers,
  classes,
  subjects,
  onClose,
  onSaved,
}: {
  teachers: UserDto[];
  classes: ClassDto[];
  subjects: SubjectDto[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [teacherId, setTeacherId] = useState("");
  const [schoolClassId, setSchoolClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [errors, setErrors] = useState<{ teacher?: string; class?: string; subject?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const next: typeof errors = {};
    if (!teacherId) next.teacher = "Select a teacher.";
    if (!schoolClassId) next.class = "Select a class.";
    if (!subjectId) next.subject = "Select a subject.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    setFormError(null);
    try {
      await teacherAssignmentsApi.create({ teacherId, schoolClassId, subjectId });
      onSaved();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title="Assign Teacher to Class &amp; Subject" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert tone="error">{formError}</Alert>}

        <Select
          label="Teacher"
          value={teacherId}
          onChange={(e) => setTeacherId(e.target.value)}
          error={errors.teacher}
          placeholder="Select a teacher"
          options={teachers.map((t) => ({ value: t.id, label: `${t.name} (${t.email})` }))}
          required
        />

        <Select
          label="Class / Course"
          value={schoolClassId}
          onChange={(e) => setSchoolClassId(e.target.value)}
          error={errors.class}
          placeholder="Select a class"
          options={classes.map((c) => ({ value: c.id, label: c.name }))}
          required
        />

        <Select
          label="Subject"
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          error={errors.subject}
          placeholder="Select a subject"
          options={subjects.map((s) => ({ value: s.id, label: s.name }))}
          required
        />

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Assign
          </Button>
        </div>
      </form>
    </Modal>
  );
}
