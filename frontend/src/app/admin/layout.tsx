import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["Admin"]}>
      <DashboardShell role="Admin">{children}</DashboardShell>
    </RoleGuard>
  );
}
