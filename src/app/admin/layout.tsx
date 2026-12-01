import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getNavBadges } from "@/lib/dashboard";
import { getLang } from "@/lib/i18n-server";
import { requireAdmin } from "@/lib/session";

/** Only users with role "admin" get past requireAdmin(). */
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireAdmin();
  const [badges, lang] = await Promise.all([getNavBadges(user.id), getLang()]);

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, image: user.image, role: user.role }}
      badges={badges}
      lang={lang}
    >
      {children}
    </DashboardShell>
  );
}
