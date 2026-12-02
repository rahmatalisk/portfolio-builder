/**
 * /dashboard/team – the Group A cards, inside the dashboard.
 *  - Every logged-in user can look at them (they are public on the home page anyway).
 *  - Only admins get the "Add / edit team" button and the pencils. They lead to /team/edit,
 *    and that page and its actions check the admin role again before anything is saved.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { PencilLineIcon } from "lucide-react";
import { TeamGrid } from "@/components/landing/team-grid";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { requireUser } from "@/lib/session";
import { getTeam } from "@/lib/team-profiles";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const [user, lang, team] = await Promise.all([requireUser(), getLang(), getTeam()]);
  const isAdmin = user.role === "admin";
  const t = getDictionary(lang).landing;

  return (
    <div className="mx-auto grid max-w-5xl gap-8">
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="grid gap-2">
          <h1 className="text-4xl font-semibold tracking-tight">Team</h1>
          <p className="max-w-xl text-muted-foreground">
            {t.teamBody} {isAdmin ? "You are an admin, so you can add and edit members." : "Only admins can add or edit members."}
          </p>
        </div>

        {isAdmin && (
          <Link href="/team/edit" className={buttonVariants({ size: "lg", className: "h-10 px-4" })}>
            <PencilLineIcon aria-hidden="true" />
            {t.teamManage}
          </Link>
        )}
      </header>

      <TeamGrid
        members={team}
        lang={lang}
        isAdmin={isAdmin}
        className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4"
        labels={{ studentId: t.teamStudentId, phone: t.teamPhone, edit: t.teamEditOne }}
      />
    </div>
  );
}
