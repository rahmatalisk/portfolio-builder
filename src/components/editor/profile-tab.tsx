"use client";

import { Field } from "@/components/form/field";
import { TextareaField } from "@/components/form/textarea-field";
import type { PortfolioContent } from "@/lib/validations";
import { AiButton } from "./ai-assist";
import { EditorCard } from "./editor-card";
import { ImageUpload } from "./image-upload";

type Profile = PortfolioContent["profile"];
type Socials = PortfolioContent["socials"];

const SOCIAL_FIELDS: { key: keyof Socials; label: string; placeholder: string }[] = [
  { key: "github", label: "GitHub", placeholder: "https://github.com/yourname" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/yourname" },
  { key: "twitter", label: "X (Twitter)", placeholder: "https://x.com/yourname" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourname" },
  { key: "website", label: "Website", placeholder: "https://yourname.dev" },
];

export function ProfileTab({
  profile,
  socials,
  errors,
  setProfile,
  setSocial,
}: {
  profile: Profile;
  socials: Socials;
  errors: Record<string, string>;
  setProfile: (field: keyof Profile, value: string) => void;
  setSocial: (field: keyof Socials, value: string) => void;
}) {
  return (
    <div className="grid gap-6">
      <EditorCard title="About you" description="The first thing visitors see.">
        <ImageUpload
          shape="round"
          label="Profile photo"
          value={profile.avatarUrl}
          onChange={(url) => setProfile("avatarUrl", url)}
        />
        <Field
          label="Full name"
          name="profile.name"
          value={profile.name}
          onChange={(e) => setProfile("name", e.target.value)}
          error={errors["profile.name"]}
        />
        <Field
          label="Headline"
          name="profile.headline"
          value={profile.headline}
          onChange={(e) => setProfile("headline", e.target.value)}
          error={errors["profile.headline"]}
          placeholder="CSE student building fast, friendly web apps"
        />
        <TextareaField
          label="Bio"
          labelAction={<AiButton field="bio" text={profile.bio} onUse={(text) => setProfile("bio", text)} />}
          name="profile.bio"
          rows={6}
          maxLength={1500}
          value={profile.bio}
          onChange={(e) => setProfile("bio", e.target.value)}
          error={errors["profile.bio"]}
          placeholder="Who you are, what you build, and what you are looking for. Leave an empty line to start a new paragraph."
        />
      </EditorCard>

      <EditorCard title="Contact details" description="Shown on your page. Leave a field empty to hide it.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Location"
            name="profile.location"
            value={profile.location}
            onChange={(e) => setProfile("location", e.target.value)}
            error={errors["profile.location"]}
            placeholder="Dhaka, Bangladesh"
          />
          <Field
            label="Phone"
            name="profile.phone"
            type="tel"
            value={profile.phone}
            onChange={(e) => setProfile("phone", e.target.value)}
            error={errors["profile.phone"]}
            placeholder="+880 1XXX-XXXXXX"
          />
        </div>
        <Field
          label="Public email"
          name="profile.email"
          type="email"
          value={profile.email}
          onChange={(e) => setProfile("email", e.target.value)}
          error={errors["profile.email"]}
          placeholder="you@example.com"
        />
      </EditorCard>

      <EditorCard title="Social links" description="Full links, starting with https://">
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((s) => (
            <Field
              key={s.key}
              label={s.label}
              name={`socials.${s.key}`}
              type="url"
              value={socials[s.key]}
              onChange={(e) => setSocial(s.key, e.target.value)}
              error={errors[`socials.${s.key}`]}
              placeholder={s.placeholder}
            />
          ))}
        </div>
      </EditorCard>
    </div>
  );
}
