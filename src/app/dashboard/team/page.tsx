/**
 * /dashboard/team – the Group A cards, inside the dashboard.
 *  - Every logged-in user can look at them (they are public on the home page anyway).
 *  - Only admins get the "Add / edit team" button and the pencils. They lead to /dashboard/team/edit,
 *    and that page and its actions check the admin role again before anything is saved.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { PencilLineIcon, UsersIcon } from "lucide-react";
import { PageHeader } from "@/components/dashboard/ui";
import { TeamGrid } from "@/components/landing/team-grid";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { requireUser } from "@/lib/session";
import { getTeam } from "@/lib/team-profiles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const [user, team] = await Promise.all([requireUser(), getTeam()]);
  const isAdmin = user.role === "admin";
  // The dashboard pages are written in English (only the sidebar follows the language switch),
  // so this page uses the English text too instead of mixing two languages.
  const lang = "en";
  const t = getDictionary(lang).landing;

  return (
    <div className="mx-auto grid grid-cols-1 max-w-5xl gap-6 sm:gap-8">
      <PageHeader
        icon={UsersIcon}
        eyebrow="Team"
        title="Team"
        description={`${t.teamBody} ${isAdmin ? "You are an admin, so you can add and edit members." : "Only admins can add or edit members."}`}
        actions={
          isAdmin && (
            <Link href="/dashboard/team/edit" className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 max-sm:w-full")}>
              <PencilLineIcon aria-hidden="true" />
              {t.teamManage}
            </Link>
          )
        }
      />

      <TeamGrid
        members={team}
        lang={lang}
        isAdmin={isAdmin}
        className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
        labels={{ studentId: t.teamStudentId, phone: t.teamPhone, edit: t.teamEditOne }}
      />
    </div>
  );
}
