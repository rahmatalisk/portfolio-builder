/**
 * Share image for the landing page and any page without its own image.
 */
import { ImageResponse } from "next/og";

export const alt = "Portfolio Builder – build your portfolio and share one link";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 80,
          background: "#1e5a44",
          color: "#f3f6f4",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>Portfolio Builder</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>/u/yourname</div>
          <div style={{ fontSize: 40, opacity: 0.85 }}>Build your portfolio tonight. Share it tomorrow.</div>
        </div>
      </div>
    ),
    size,
  );
}
