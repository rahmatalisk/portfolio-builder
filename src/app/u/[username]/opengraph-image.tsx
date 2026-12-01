/**
 * The picture shown when someone shares /u/[username] on LinkedIn,
 * Facebook, WhatsApp, X… (1200 × 630 px, made on the fly with next/og).
 *
 * next/og turns this JSX into a PNG. It supports a subset of CSS:
 * every element with several children needs `display: "flex"`.
 */
import { ImageResponse } from "next/og";
import { LONGEST_ONE_LINE, nameWidthUnits } from "@/lib/name-fit";
import { findPortfolioByUsername, isPortfolioPublic } from "@/lib/portfolio";
import { textColorOn } from "@/lib/portfolio-theme";
import { findUserById } from "@/lib/users";

export const alt = "Portfolio preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const portfolio = await findPortfolioByUsername(username);
  const owner = portfolio ? await findUserById(portfolio.userId) : null;

  // Drafts, private portfolios and banned users get a plain card that reveals nothing.
  const visible = portfolio && owner && !owner.banned && isPortfolioPublic(portfolio) ? portfolio : null;
  const name = visible?.profile.name ?? "Portfolio Builder";
  const headline = (visible?.profile.headline ?? "Your work, one link").slice(0, 90);
  const accent = visible?.accentColor ?? "#1E5A44";
  const avatar = visible?.profile.avatarUrl;
  const skills = visible?.skills.slice(0, 4) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#ffffff",
          color: "#15191a",
          borderLeft: `28px solid ${accent}`,
          padding: "64px 72px",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {avatar && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" width={120} height={120} style={{ borderRadius: 999, objectFit: "cover" }} />
          )}
          <div style={{ display: "flex", fontSize: 30, color: "#5d6865" }}>/u/{username}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              // One line: a longer name gets a smaller size (the space is 1028px wide).
              fontSize: Math.min(92, Math.floor(1028 / (Math.min(nameWidthUnits(name), LONGEST_ONE_LINE) * 0.62))),
              whiteSpace: nameWidthUnits(name) <= LONGEST_ONE_LINE ? "nowrap" : "normal",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -3,
            }}
          >
            {name}
          </div>
          <div style={{ fontSize: 40, color: "#5d6865", lineHeight: 1.25 }}>{headline}</div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {skills.map((skill) => (
            <div
              key={skill}
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: 999,
                background: accent,
                color: textColorOn(accent),
                fontSize: 26,
              }}
            >
              {skill}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
