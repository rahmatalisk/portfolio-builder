/**
 * The team editor used to live at /team/edit. It is now part of the dashboard
 * (/dashboard/team/edit, admins only); this keeps old links working.
 */
import { redirect } from "next/navigation";

export default async function OldTeamEditPage({ searchParams }: PageProps<"/team/edit">) {
  const { member } = await searchParams;
  redirect(`/dashboard/team/edit${typeof member === "string" ? `?member=${encodeURIComponent(member)}` : ""}`);
}
