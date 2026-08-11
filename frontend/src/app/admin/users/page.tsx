"use client";

import { useState } from "react";
import { UserRoundPlus, Users } from "lucide-react";
import { usersApi } from "@/lib/api/users";
import { useApiData } from "@/lib/useApiData";
import { useToast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardBody } from "@/components/ui/Card";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { RoleBadge, UserStatusBadge } from "@/components/ui/Badge";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UserFormModal } from "./UserFormModal";
import type { UserDto } from "@/lib/api/types";

export default function AdminUsersPage() {
  const { data: users, isLoading, error, refetch } = useApiData(() => usersApi.getAll());
  const [modalUser, setModalUser] = useState<UserDto | null | "new">(null);
  const [statusTarget, setStatusTarget] = useState<UserDto | null>(null);
  const toast = useToast();

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Users"
        description="Create and manage Admin, Teacher, and Student accounts."
        actions={
          <Button onClick={() => setModalUser("new")}>
            <UserRoundPlus className="h-4 w-4" aria-hidden="true" />
            Create user
          </Button>
        }
      />
      <Card>
        <CardBody>
          {isLoading && <TableSkeleton columns={5} />}
          {error && <ErrorState message={error} onRetry={refetch} />}
          {!isLoading && !error && users && users.length === 0 && (
            <EmptyState icon={Users} title="No users found." description="Create the first user to get started." />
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
              <tbody>
                {users.map((user) => (
                  <Tr key={user.id}>
                    <Td className="font-medium text-zinc-900">{user.name}</Td>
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
                  </Tr>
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
            const wasCreate = modalUser === "new";
            setModalUser(null);
            refetch();
            toast.success(wasCreate ? "User created." : "User updated.");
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
            const name = statusTarget.name;
            const wasActive = statusTarget.isActive;
            setStatusTarget(null);
            refetch();
            toast.success(`${name} ${wasActive ? "deactivated" : "activated"}.`);
          }}
        />
      )}
    </div>
  );
}
