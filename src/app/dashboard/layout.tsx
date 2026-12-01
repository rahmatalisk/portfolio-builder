import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getNavBadges } from "@/lib/dashboard";
import { getLang } from "@/lib/i18n-server";
import { requireUser } from "@/lib/session";

/**
 * Every page inside /dashboard uses this layout.
 * requireUser() is the REAL security check: no valid session → /login.
 */
export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requireUser();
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
