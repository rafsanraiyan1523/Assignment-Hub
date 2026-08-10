import type { UserRole } from "@/lib/api/types";

export interface NavItem {
  label: string;
  href: string;
}

export const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  Admin: [
    { label: "Users", href: "/admin/users" },
    { label: "Classes", href: "/admin/classes" },
    { label: "Subjects", href: "/admin/subjects" },
    { label: "Teacher Assignments", href: "/admin/teacher-assignments" },
    { label: "Student Enrollments", href: "/admin/student-enrollments" },
    { label: "Assignments", href: "/admin/assignments" },
    { label: "Submissions", href: "/admin/submissions" },
  ],
  Teacher: [{ label: "My Assignments", href: "/teacher/assignments" }],
  Student: [{ label: "Assignments", href: "/student/assignments" }],
};
