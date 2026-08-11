import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  UserCog,
  UserPlus,
  ClipboardList,
  FileCheck2,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/lib/api/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  Admin: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Classes", href: "/admin/classes", icon: Building2 },
    { label: "Subjects", href: "/admin/subjects", icon: BookOpen },
    { label: "Teacher Assignments", href: "/admin/teacher-assignments", icon: UserCog },
    { label: "Student Enrollments", href: "/admin/student-enrollments", icon: UserPlus },
    { label: "Assignments", href: "/admin/assignments", icon: ClipboardList },
    { label: "Submissions", href: "/admin/submissions", icon: FileCheck2 },
  ],
  Teacher: [
    { label: "Dashboard", href: "/teacher", icon: LayoutDashboard },
    { label: "My Assignments", href: "/teacher/assignments", icon: ClipboardList },
  ],
  Student: [
    { label: "Dashboard", href: "/student", icon: LayoutDashboard },
    { label: "Assignments", href: "/student/assignments", icon: ClipboardList },
  ],
};
