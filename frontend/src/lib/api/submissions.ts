import { apiRequest } from "@/lib/api/client";
import type { ReviewSubmissionRequestDto, SaveSubmissionRequestDto, SubmissionDto } from "@/lib/api/types";

export const submissionsApi = {
  /** Admin only - every submission in the system, across every assignment and class. */
  getAll: () => apiRequest<SubmissionDto[]>("/api/submissions"),

  /** Admin, or the Teacher who owns the assignment - every submission received for it. */
  getForAssignment: (assignmentId: string) =>
    apiRequest<SubmissionDto[]>(`/api/assignments/${assignmentId}/submissions`),

  /** Student only - their own submission for one assignment, or null if they have not submitted yet. */
  getMineForAssignment: async (assignmentId: string): Promise<SubmissionDto | null> => {
    try {
      return await apiRequest<SubmissionDto>(`/api/assignments/${assignmentId}/submissions/mine`);
    } catch (error) {
      if (error instanceof Error && "status" in error && (error as { status: number }).status === 404) {
        return null;
      }
      throw error;
    }
  },

  /** Student only - every submission they have made, across all assignments. */
  getMine: () => apiRequest<SubmissionDto[]>("/api/submissions/mine"),

  getById: (id: string) => apiRequest<SubmissionDto>(`/api/submissions/${id}`),

  create: (assignmentId: string, request: SaveSubmissionRequestDto) =>
    apiRequest<SubmissionDto>(`/api/assignments/${assignmentId}/submissions`, { method: "POST", body: request }),

  updateMine: (assignmentId: string, request: SaveSubmissionRequestDto) =>
    apiRequest<SubmissionDto>(`/api/assignments/${assignmentId}/submissions/mine`, { method: "PUT", body: request }),

  review: (id: string, request: ReviewSubmissionRequestDto) =>
    apiRequest<SubmissionDto>(`/api/submissions/${id}/review`, { method: "PATCH", body: request }),
};
