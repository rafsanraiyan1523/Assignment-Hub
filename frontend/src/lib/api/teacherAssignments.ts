import { apiRequest } from "@/lib/api/client";
import type { CreateTeacherAssignmentRequestDto, TeacherAssignmentDto } from "@/lib/api/types";

export const teacherAssignmentsApi = {
  /** Admin receives every teacher-assignment; a Teacher receives only their own. */
  getAll: () => apiRequest<TeacherAssignmentDto[]>("/api/teacher-assignments"),

  create: (request: CreateTeacherAssignmentRequestDto) =>
    apiRequest<TeacherAssignmentDto>("/api/teacher-assignments", { method: "POST", body: request }),

  remove: (id: string) => apiRequest<void>(`/api/teacher-assignments/${id}`, { method: "DELETE" }),
};
