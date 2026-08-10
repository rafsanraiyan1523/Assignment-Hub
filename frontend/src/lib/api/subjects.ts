import { apiRequest } from "@/lib/api/client";
import type { SaveSubjectRequestDto, SubjectDto } from "@/lib/api/types";

export const subjectsApi = {
  getAll: () => apiRequest<SubjectDto[]>("/api/subjects"),

  getById: (id: string) => apiRequest<SubjectDto>(`/api/subjects/${id}`),

  create: (request: SaveSubjectRequestDto) =>
    apiRequest<SubjectDto>("/api/subjects", { method: "POST", body: request }),

  update: (id: string, request: SaveSubjectRequestDto) =>
    apiRequest<SubjectDto>(`/api/subjects/${id}`, { method: "PUT", body: request }),

  remove: (id: string) => apiRequest<void>(`/api/subjects/${id}`, { method: "DELETE" }),
};
