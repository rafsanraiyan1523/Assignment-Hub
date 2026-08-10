"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { ApiError } from "@/lib/api/client";

interface NamedRecord {
  id: string;
  name: string;
  description: string | null;
}

export function NameDescriptionForm({
  resourceLabel,
  record,
  onClose,
  onSave,
}: {
  resourceLabel: string;
  /** null = create mode. */
  record: NamedRecord | null;
  onClose: () => void;
  onSave: (values: { name: string; description?: string | null }) => Promise<unknown>;
}) {
  const isEditMode = record !== null;
  const [name, setName] = useState(record?.name ?? "");
  const [description, setDescription] = useState(record?.description ?? "");
  const [nameError, setNameError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!name.trim()) {
      setNameError(`${resourceLabel} name is required.`);
      return;
    }
    setNameError(undefined);
    setFormError(null);
    setIsSubmitting(true);

    try {
      await onSave({ name, description: description.trim() ? description : null });
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={isEditMode ? `Edit ${resourceLabel}` : `Create ${resourceLabel}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert tone="error">{formError}</Alert>}

        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} error={nameError} required />

        <Textarea
          label="Description"
          value={description ?? ""}
          onChange={(e) => setDescription(e.target.value)}
          hint="Optional."
        />

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEditMode ? "Save changes" : `Create ${resourceLabel.toLowerCase()}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
