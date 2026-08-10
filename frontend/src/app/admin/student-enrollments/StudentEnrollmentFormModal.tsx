"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { studentEnrollmentsApi } from "@/lib/api/studentEnrollments";
import { ApiError } from "@/lib/api/client";
import type { ClassDto, UserDto } from "@/lib/api/types";

export function StudentEnrollmentFormModal({
  students,
  classes,
  onClose,
  onSaved,
}: {
  students: UserDto[];
  classes: ClassDto[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [studentId, setStudentId] = useState("");
  const [schoolClassId, setSchoolClassId] = useState("");
  const [errors, setErrors] = useState<{ student?: string; class?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const next: typeof errors = {};
    if (!studentId) next.student = "Select a student.";
    if (!schoolClassId) next.class = "Select a class.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    setFormError(null);
    try {
      await studentEnrollmentsApi.create({ studentId, schoolClassId });
      onSaved();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title="Enroll Student in Class" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert tone="error">{formError}</Alert>}

        <Select
          label="Student"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          error={errors.student}
          placeholder="Select a student"
          options={students.map((s) => ({ value: s.id, label: `${s.name} (${s.email})` }))}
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

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Enroll
          </Button>
        </div>
      </form>
    </Modal>
  );
}
