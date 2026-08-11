import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["Teacher"]}>
      <DashboardShell role="Teacher">{children}</DashboardShell>
    </RoleGuard>
  );
}
