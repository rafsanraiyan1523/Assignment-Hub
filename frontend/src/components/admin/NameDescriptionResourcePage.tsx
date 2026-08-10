"use client";

import { useState } from "react";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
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
  pageDescription,
  api,
}: {
  resourceLabel: string;
  pageDescription: string;
  api: ResourceApi<T>;
}) {
  const { data: records, isLoading, error, refetch } = useApiData(() => api.getAll());
  const [editTarget, setEditTarget] = useState<T | null | "new">(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader
          title={`${resourceLabel}s`}
          description={pageDescription}
          actions={<Button onClick={() => setEditTarget("new")}>Create {resourceLabel.toLowerCase()}</Button>}
        />
        <CardBody>
          {isLoading && <LoadingState label={`Loading ${resourceLabel.toLowerCase()}s…`} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && records && records.length === 0 && (
            <EmptyState
              title={`No ${resourceLabel.toLowerCase()}s found.`}
              description={`Create the first ${resourceLabel.toLowerCase()} to get started.`}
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
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id}>
                    <Td className="font-medium text-slate-900">{record.name}</Td>
                    <Td className="text-slate-500">{record.description || "—"}</Td>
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
                  </tr>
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
            if (editTarget === "new") {
              await api.create(values);
            } else {
              await api.update(editTarget.id, values);
            }
            setEditTarget(null);
            refetch();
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
          }}
        />
      )}
    </div>
  );
}
