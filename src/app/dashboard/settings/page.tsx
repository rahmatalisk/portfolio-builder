import type { Metadata } from "next";
import { headers } from "next/headers";
import { GlobeIcon, KeyRoundIcon, LogOutIcon, SettingsIcon, Trash2Icon, UserRoundIcon } from "lucide-react";
import { PageHeader, SettingsSection } from "@/components/dashboard/ui";
import { auth } from "@/lib/auth";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { PortfolioSettingsForm } from "@/components/dashboard/portfolio-settings-form";
import {
  ChangePasswordForm,
  DeleteAccount,
  NameForm,
  SignOutEverywhere,
} from "@/components/dashboard/account-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const portfolio = await getOrCreatePortfolio(user);

  // Which login methods does this user have? (credential = email + password)
  const accounts = await auth.api.listUserAccounts({ headers: await headers() });
  const hasPassword = accounts.some((account) => account.providerId === "credential");
  const socialLogins = accounts.filter((a) => a.providerId !== "credential").map((a) => a.providerId);

  return (
    <div className="mx-auto grid grid-cols-1 max-w-4xl gap-6 sm:gap-8">
      <PageHeader icon={SettingsIcon} eyebrow="Settings" title="Settings" description={`Signed in as ${user.email}`} />

      <div className="grid gap-4 sm:gap-6">
        <SettingsSection icon={GlobeIcon} title="Portfolio" description="Your public link and who can see it.">
          <PortfolioSettingsForm username={portfolio.username} isPrivate={portfolio.isPrivate} />
        </SettingsSection>

        <SettingsSection icon={UserRoundIcon} title="Your name" description="Shown in the dashboard and in emails.">
          <NameForm name={user.name} />
        </SettingsSection>

        <SettingsSection
          icon={KeyRoundIcon}
          title="Password"
          description={
            hasPassword
              ? "Use 8 or more characters with letters and numbers."
              : `You log in with ${socialLogins.join(" and ")}, so there is no password to change.`
          }
        >
          {hasPassword && <ChangePasswordForm />}
        </SettingsSection>

        <SettingsSection icon={LogOutIcon} title="Sessions" description="Lost a phone or used a shared computer? End every session.">
          <SignOutEverywhere />
        </SettingsSection>

        <SettingsSection
          icon={Trash2Icon}
          tone="danger"
          title="Delete account"
          description="Removes your account, portfolio, blog posts, messages, testimonials and analytics forever."
        >
          <DeleteAccount hasPassword={hasPassword} />
        </SettingsSection>
      </div>
    </div>
  );
}
