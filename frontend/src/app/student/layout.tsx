import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { NAV_ITEMS } from "@/components/layout/nav-config";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["Student"]}>
      <DashboardShell navItems={NAV_ITEMS.Student}>{children}</DashboardShell>
    </RoleGuard>
  );
}
