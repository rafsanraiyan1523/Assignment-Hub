import { apiRequest } from "@/lib/api/client";
import type { AssignmentDto, CreateAssignmentRequestDto, UpdateAssignmentRequestDto } from "@/lib/api/types";

export const assignmentsApi = {
  /** Admin: all. Teacher: own. Student: Published assignments for their class(es) only. */
  getAll: () => apiRequest<AssignmentDto[]>("/api/assignments"),

  getById: (id: string) => apiRequest<AssignmentDto>(`/api/assignments/${id}`),

  create: (request: CreateAssignmentRequestDto) =>
    apiRequest<AssignmentDto>("/api/assignments", { method: "POST", body: request }),

  update: (id: string, request: UpdateAssignmentRequestDto) =>
    apiRequest<AssignmentDto>(`/api/assignments/${id}`, { method: "PUT", body: request }),

  remove: (id: string) => apiRequest<void>(`/api/assignments/${id}`, { method: "DELETE" }),

  publish: (id: string) => apiRequest<AssignmentDto>(`/api/assignments/${id}/publish`, { method: "PATCH" }),
};
