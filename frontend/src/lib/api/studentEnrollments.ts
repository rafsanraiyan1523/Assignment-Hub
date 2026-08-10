import { apiRequest } from "@/lib/api/client";
import type { CreateStudentEnrollmentRequestDto, StudentEnrollmentDto } from "@/lib/api/types";

export const studentEnrollmentsApi = {
  /** Admin receives every enrollment; a Student receives only their own. */
  getAll: () => apiRequest<StudentEnrollmentDto[]>("/api/student-enrollments"),

  create: (request: CreateStudentEnrollmentRequestDto) =>
    apiRequest<StudentEnrollmentDto>("/api/student-enrollments", { method: "POST", body: request }),

  remove: (id: string) => apiRequest<void>(`/api/student-enrollments/${id}`, { method: "DELETE" }),
};
