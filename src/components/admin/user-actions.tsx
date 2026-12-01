"use client";

import { useTransition } from "react";
import { BanIcon, ShieldCheckIcon, ShieldOffIcon, Trash2Icon, UndoIcon } from "lucide-react";
import { toast } from "sonner";
import { banUser, deleteUser, setUserRole, unbanUser } from "@/actions/admin";
import { Button } from "@/components/ui/button";

type Props = { userId: string; name: string; banned: boolean; role: string; isSelf: boolean };

/** Ban / unban, make admin / remove admin, delete – for one row of the user table. */
export function UserActions({ userId, name, banned, role, isSelf }: Props) {
  const [pending, startTransition] = useTransition();

  if (isSelf) return <span className="text-xs text-muted-foreground">This is you</span>;

  function run(action: () => Promise<{ ok: boolean; message?: string }>, success: string) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(success);
      else toast.error(result.message ?? "Something went wrong.");
    });
  }

  function ban() {
    const reason = window.prompt(`Why are you banning ${name}? (shown to them when they try to log in)`, "Spam");
    if (reason === null) return; // cancelled
    run(() => banUser(userId, reason), `${name} is banned and logged out. Their portfolio is hidden.`);
  }

  function remove() {
    if (!window.confirm(`Delete ${name} and ALL their data (portfolio, posts, messages)? This cannot be undone.`)) return;
    run(() => deleteUser(userId), `${name} was deleted.`);
  }

  return (
    <div className="flex flex-wrap justify-end gap-1">
      {banned ? (
        <Button size="sm" variant="outline" className="h-8 px-2.5" disabled={pending} onClick={() => run(() => unbanUser(userId), `${name} is unbanned.`)}>
          <UndoIcon /> Unban
        </Button>
      ) : (
        <Button size="sm" variant="outline" className="h-8 px-2.5" disabled={pending} onClick={ban}>
          <BanIcon /> Ban
        </Button>
      )}
      {role === "admin" ? (
        <Button size="sm" variant="ghost" className="h-8 px-2.5" disabled={pending} onClick={() => run(() => setUserRole(userId, "user"), `${name} is now a normal user.`)}>
          <ShieldOffIcon /> Remove admin
        </Button>
      ) : (
        <Button size="sm" variant="ghost" className="h-8 px-2.5" disabled={pending} onClick={() => run(() => setUserRole(userId, "admin"), `${name} is now an admin.`)}>
          <ShieldCheckIcon /> Make admin
        </Button>
      )}
      <Button size="icon-sm" variant="ghost" aria-label={`Delete ${name}`} className="text-muted-foreground hover:text-destructive" disabled={pending} onClick={remove}>
        <Trash2Icon />
      </Button>
    </div>
  );
}
