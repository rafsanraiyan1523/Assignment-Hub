"use client";

import { useState } from "react";
import { usersApi } from "@/lib/api/users";
import { useApiData } from "@/lib/useApiData";
import { Card, CardHeader, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { RoleBadge, UserStatusBadge } from "@/components/ui/Badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/States";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UserFormModal } from "./UserFormModal";
import type { UserDto } from "@/lib/api/types";

export default function AdminUsersPage() {
  const { data: users, isLoading, error, refetch } = useApiData(() => usersApi.getAll());
  const [modalUser, setModalUser] = useState<UserDto | null | "new">(null);
  const [statusTarget, setStatusTarget] = useState<UserDto | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader
          title="Users"
          description="Create and manage Admin, Teacher, and Student accounts."
          actions={<Button onClick={() => setModalUser("new")}>Create user</Button>}
        />
        <CardBody>
          {isLoading && <LoadingState label="Loading users…" />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && users && users.length === 0 && (
            <EmptyState title="No users found." description="Create the first user to get started." />
          )}
          {!isLoading && !error && users && users.length > 0 && (
            <TableContainer>
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Email</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id}>
                    <Td className="font-medium text-slate-900">{user.name}</Td>
                    <Td>{user.email}</Td>
                    <Td>
                      <RoleBadge role={user.role} />
                    </Td>
                    <Td>
                      <UserStatusBadge isActive={user.isActive} />
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-2">
                        <Button variant="secondary" size="sm" onClick={() => setModalUser(user)}>
                          Edit
                        </Button>
                        <Button
                          variant={user.isActive ? "danger" : "primary"}
                          size="sm"
                          onClick={() => setStatusTarget(user)}
                        >
                          {user.isActive ? "Deactivate" : "Activate"}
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

      {modalUser !== null && (
        <UserFormModal
          user={modalUser === "new" ? null : modalUser}
          onClose={() => setModalUser(null)}
          onSaved={() => {
            setModalUser(null);
            refetch();
          }}
        />
      )}

      {statusTarget && (
        <ConfirmDialog
          title={statusTarget.isActive ? "Deactivate user" : "Activate user"}
          message={
            statusTarget.isActive
              ? `${statusTarget.name} will no longer be able to log in. You can reactivate them at any time.`
              : `${statusTarget.name} will be able to log in again.`
          }
          confirmLabel={statusTarget.isActive ? "Deactivate" : "Activate"}
          danger={statusTarget.isActive}
          onCancel={() => setStatusTarget(null)}
          onConfirm={async () => {
            await usersApi.updateStatus(statusTarget.id, { isActive: !statusTarget.isActive });
            setStatusTarget(null);
            refetch();
          }}
        />
      )}
    </div>
  );
}
