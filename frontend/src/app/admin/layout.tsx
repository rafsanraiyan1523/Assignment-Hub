import { RoleGuard } from "@/components/RoleGuard";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { NAV_ITEMS } from "@/components/layout/nav-config";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["Admin"]}>
      <DashboardShell navItems={NAV_ITEMS.Admin}>{children}</DashboardShell>
    </RoleGuard>
  );
}
