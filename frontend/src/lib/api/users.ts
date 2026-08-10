import { apiRequest } from "@/lib/api/client";
import type {
  CreateUserRequestDto,
  UpdateUserRequestDto,
  UpdateUserStatusRequestDto,
  UserDto,
  UserRole,
} from "@/lib/api/types";

export const usersApi = {
  getAll: (role?: UserRole) =>
    apiRequest<UserDto[]>(`/api/users${role ? `?role=${encodeURIComponent(role)}` : ""}`),

  getById: (id: string) => apiRequest<UserDto>(`/api/users/${id}`),

  create: (request: CreateUserRequestDto) =>
    apiRequest<UserDto>("/api/users", { method: "POST", body: request }),

  update: (id: string, request: UpdateUserRequestDto) =>
    apiRequest<UserDto>(`/api/users/${id}`, { method: "PUT", body: request }),

  updateStatus: (id: string, request: UpdateUserStatusRequestDto) =>
    apiRequest<UserDto>(`/api/users/${id}/status`, { method: "PATCH", body: request }),
};
