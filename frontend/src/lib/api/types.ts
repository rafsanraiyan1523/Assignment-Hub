/**
 * TypeScript mirrors of the backend's DTOs (AssignmentManagement.Application/DTOs/**).
 * Keep field names and casing exactly in sync with the C# DTOs - the API serializes with
 * camelCase property names and string enum values (see Program.cs JsonStringEnumConverter).
 */

export type UserRole = "Admin" | "Teacher" | "Student";

export type AssignmentStatus = "Draft" | "Published";

export type SubmissionStatus = "Submitted" | "Late" | "Reviewed";

// ---- Auth ----

export interface UserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  accessToken: string;
  expiresAtUtc: string;
  user: UserDto;
}

// ---- Users (Admin) ----

export interface CreateUserRequestDto {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserRequestDto {
  name: string;
  email: string;
  role: UserRole;
}

export interface UpdateUserStatusRequestDto {
  isActive: boolean;
}

// ---- Classes ----

export interface ClassDto {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SaveClassRequestDto {
  name: string;
  description?: string | null;
}

// ---- Subjects ----

export interface SubjectDto {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SaveSubjectRequestDto {
  name: string;
  description?: string | null;
}

// ---- Teacher assignments ----

export interface TeacherAssignmentDto {
  id: string;
  teacherId: string;
  teacherName: string;
  schoolClassId: string;
  schoolClassName: string;
  subjectId: string;
  subjectName: string;
  createdAt: string;
}

export interface CreateTeacherAssignmentRequestDto {
  teacherId: string;
  schoolClassId: string;
  subjectId: string;
}

// ---- Student enrollments ----

export interface StudentEnrollmentDto {
  id: string;
  studentId: string;
  studentName: string;
  schoolClassId: string;
  schoolClassName: string;
  createdAt: string;
}

export interface CreateStudentEnrollmentRequestDto {
  studentId: string;
  schoolClassId: string;
}

// ---- Assignments ----

export interface AssignmentDto {
  id: string;
  title: string;
  description: string;
  deadline: string;
  maximumMarks: number;
  status: AssignmentStatus;
  allowLateSubmissions: boolean;
  schoolClassId: string;
  schoolClassName: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssignmentRequestDto {
  title: string;
  description: string;
  deadline: string;
  maximumMarks: number;
  schoolClassId: string;
  subjectId: string;
  allowLateSubmissions: boolean;
}

export interface UpdateAssignmentRequestDto {
  title: string;
  description: string;
  deadline: string;
  maximumMarks: number;
  allowLateSubmissions: boolean;
}

// ---- Submissions ----

export interface SubmissionDto {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  studentId: string;
  studentName: string;
  content: string;
  submittedAt: string;
  status: SubmissionStatus;
  marks: number | null;
  feedback: string | null;
  updatedAt: string;
}

export interface SaveSubmissionRequestDto {
  content: string;
}

export interface ReviewSubmissionRequestDto {
  marks?: number | null;
  feedback?: string | null;
  status?: SubmissionStatus | null;
}
