"use client";

import { useState } from "react";
import { FolderOpen, Plus } from "lucide-react";
import { useApiData } from "@/lib/useApiData";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { NameDescriptionForm } from "@/components/admin/NameDescriptionForm";

interface NamedRecord {
  id: string;
  name: string;
  description: string | null;
}

interface ResourceApi<T extends NamedRecord> {
  getAll: () => Promise<T[]>;
  create: (values: { name: string; description?: string | null }) => Promise<T>;
  update: (id: string, values: { name: string; description?: string | null }) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

/** Shared CRUD UI for Classes and Subjects - structurally identical resources (name + optional description). */
export function NameDescriptionResourcePage<T extends NamedRecord>({
  resourceLabel,
  resourcePluralLabel,
  pageDescription,
  api,
}: {
  resourceLabel: string;
  /** Defaults to `${resourceLabel}s` - pass explicitly for irregular plurals (e.g. "Class" -> "Classes"). */
  resourcePluralLabel?: string;
  pageDescription: string;
  api: ResourceApi<T>;
}) {
  const pluralLabel = resourcePluralLabel ?? `${resourceLabel}s`;
  const { data: records, isLoading, error, refetch } = useApiData(() => api.getAll());
  const [editTarget, setEditTarget] = useState<T | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const toast = useToast();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={pluralLabel}
        description={pageDescription}
        actions={
          <Button onClick={() => setEditTarget("new")}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create {resourceLabel.toLowerCase()}
          </Button>
        }
      />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={3} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && records && records.length === 0 && (
            <EmptyState
              icon={FolderOpen}
              title={`No ${pluralLabel.toLowerCase()} found.`}
              description={`Create the first ${resourceLabel.toLowerCase()} to get started.`}
              action={<Button size="sm" onClick={() => setEditTarget("new")}>Create {resourceLabel.toLowerCase()}</Button>}
            />
          )}
          {!isLoading && !error && records && records.length > 0 && (
            <TableContainer>
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Description</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <Tr key={record.id}>
                    <Td className="font-medium text-zinc-900">{record.name}</Td>
                    <Td className="text-zinc-500">{record.description || "—"}</Td>
                    <Td>
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setEditTarget(record)}>
                          Edit
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setDeleteTarget(record)}>
                          Delete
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

      {editTarget !== null && (
        <NameDescriptionForm
          resourceLabel={resourceLabel}
          record={editTarget === "new" ? null : editTarget}
          onClose={() => setEditTarget(null)}
          onSave={async (values) => {
            const isCreate = editTarget === "new";
            if (isCreate) {
              await api.create(values);
            } else {
              await api.update(editTarget.id, values);
            }
            setEditTarget(null);
            refetch();
            toast.success(isCreate ? `${resourceLabel} created.` : `${resourceLabel} updated.`);
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title={`Delete ${resourceLabel.toLowerCase()}`}
          message={`Are you sure you want to delete "${deleteTarget.name}"? This cannot be undone.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setDeleteTarget(null)}
          onConfirm={async () => {
            await api.remove(deleteTarget.id);
            setDeleteTarget(null);
            refetch();
            toast.success(`${resourceLabel} deleted.`);
          }}
        />
      )}
    </div>
  );
}
