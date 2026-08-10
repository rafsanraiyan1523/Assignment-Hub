import { apiRequest } from "@/lib/api/client";
import type { ClassDto, SaveClassRequestDto } from "@/lib/api/types";

export const classesApi = {
  getAll: () => apiRequest<ClassDto[]>("/api/classes"),

  getById: (id: string) => apiRequest<ClassDto>(`/api/classes/${id}`),

  create: (request: SaveClassRequestDto) =>
    apiRequest<ClassDto>("/api/classes", { method: "POST", body: request }),

  update: (id: string, request: SaveClassRequestDto) =>
    apiRequest<ClassDto>(`/api/classes/${id}`, { method: "PUT", body: request }),

  remove: (id: string) => apiRequest<void>(`/api/classes/${id}`, { method: "DELETE" }),
};
