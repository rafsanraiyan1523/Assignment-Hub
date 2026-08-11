import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["Student"]}>
      <DashboardShell role="Student">{children}</DashboardShell>
    </RoleGuard>
  );
}
