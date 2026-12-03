"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ChevronsUpDownIcon, LogOutIcon, MoonIcon, SettingsIcon, SunIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import type { Dictionary } from "@/lib/i18n";
import { nameInitials } from "@/lib/utils";

export type MenuUser = { name: string; email: string; image?: string | null; role?: string | null };

export function UserMenu({ user, labels }: { user: MenuUser; labels: Dictionary["menu"] }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  async function logOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex min-h-12 w-full items-center gap-3 rounded-xl p-2 text-left outline-none hover:bg-sidebar-accent/70 focus-visible:ring-3 focus-visible:ring-ring/50">
        <Avatar className="size-9 ring-2 ring-card">
          {user.image && <AvatarImage src={user.image} alt="" />}
          <AvatarFallback className="bg-linear-to-br from-[#1e5a44] to-[#0f221b] font-heading text-white">{nameInitials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="grid min-w-0 flex-1 leading-tight">
          <span className="truncate text-sm font-medium">{user.name}</span>
          <span className="truncate text-xs text-muted-foreground">{user.email}</span>
        </span>
        <ChevronsUpDownIcon className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="top" align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{user.role === "admin" ? labels.signedInAdmin : labels.signedIn}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuItem render={<Link href="/dashboard/settings" />}>
          <SettingsIcon /> {labels.account}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
          {resolvedTheme === "dark" ? <SunIcon /> : <MoonIcon />}
          {resolvedTheme === "dark" ? labels.light : labels.dark}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={logOut}>
          <LogOutIcon /> {labels.logout}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
