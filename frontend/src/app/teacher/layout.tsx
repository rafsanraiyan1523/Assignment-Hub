import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { NAV_ITEMS } from "@/components/layout/nav-config";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["Teacher"]}>
      <DashboardShell navItems={NAV_ITEMS.Teacher}>{children}</DashboardShell>
    </RoleGuard>
  );
}
