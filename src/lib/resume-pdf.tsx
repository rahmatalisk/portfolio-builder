/**
 * Resume PDF made with @react-pdf/renderer (free, runs on our server).
 *
 * It looks like React, but <Document>, <Page>, <View> and <Text> draw a PDF
 * instead of HTML. Styles are a small subset of CSS (flexbox, fonts, colours).
 * The layout is simple and single-column so job-application systems (ATS)
 * can read it.
 *
 * Note: the built-in Helvetica font has no Bangla letters, so the resume
 * should be written in English.
 */
import "server-only";
import { Document, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { SectionKey } from "./portfolio-config";
import type { PortfolioData } from "./portfolio";

const INK = "#15191a";
const MUTED = "#5d6865";

function createStyles(accent: string) {
  return StyleSheet.create({
    page: { padding: 42, fontSize: 10, lineHeight: 1.45, color: INK, fontFamily: "Helvetica" },
    // Big text needs its own lineHeight, otherwise it inherits the small one and overlaps.
    name: { fontSize: 24, lineHeight: 1.2, fontFamily: "Helvetica-Bold" },
    headline: { fontSize: 12, lineHeight: 1.3, color: MUTED, marginTop: 4 },
    contact: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 8, color: MUTED },
    link: { color: accent, textDecoration: "none" },
    section: { marginTop: 16 },
    sectionTitle: {
      fontSize: 11,
      fontFamily: "Helvetica-Bold",
      color: accent,
      borderBottomWidth: 1,
      borderBottomColor: "#e3e8e5",
      paddingBottom: 3,
      marginBottom: 8,
    },
    item: { marginBottom: 8 },
    row: { flexDirection: "row", justifyContent: "space-between" },
    itemTitle: { fontFamily: "Helvetica-Bold" },
    small: { color: MUTED },
  });
}

/** "Jun 2024 – Present" */
function period(start: string, end: string) {
  return start && end ? `${start} – ${end}` : start || end;
}

/** "https://github.com/rahmat-ali" → "github.com/rahmat-ali" */
function shortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function ResumeDocument({ data }: { data: PortfolioData }) {
  const s = createStyles(data.accentColor);
  const { profile, socials } = data;
  const links = Object.values(socials).filter(Boolean);

  // Same order and on/off switches as the web page (testimonials/contact skipped).
  const order = data.sections.filter((x) => x.visible).map((x) => x.key);

  const blocks: Partial<Record<SectionKey, React.ReactNode>> = {
    about: profile.bio && (
      <View style={s.section} key="about">
        <Text style={s.sectionTitle}>About</Text>
        <Text>{profile.bio}</Text>
      </View>
    ),
    experience: data.experience.length > 0 && (
      <View style={s.section} key="experience">
        <Text style={s.sectionTitle}>Experience</Text>
        {data.experience.map((e) => (
          <View key={e.id} style={s.item} wrap={false}>
            <View style={s.row}>
              <Text style={s.itemTitle}>
                {e.role}, {e.company}
              </Text>
              <Text style={s.small}>{period(e.start, e.end)}</Text>
            </View>
            {e.description && <Text>{e.description}</Text>}
          </View>
        ))}
      </View>
    ),
    projects: data.projects.length > 0 && (
      <View style={s.section} key="projects">
        <Text style={s.sectionTitle}>Projects</Text>
        {data.projects.map((p) => (
          <View key={p.id} style={s.item} wrap={false}>
            <View style={s.row}>
              <Text style={s.itemTitle}>{p.title}</Text>
              {p.tags.length > 0 && <Text style={s.small}>{p.tags.join(", ")}</Text>}
            </View>
            {p.description && <Text>{p.description}</Text>}
            {(p.liveUrl || p.repoUrl) && (
              <Text style={s.small}>
                {p.liveUrl && <Link src={p.liveUrl} style={s.link}>{shortUrl(p.liveUrl)}</Link>}
                {p.liveUrl && p.repoUrl && "   "}
                {p.repoUrl && <Link src={p.repoUrl} style={s.link}>{shortUrl(p.repoUrl)}</Link>}
              </Text>
            )}
          </View>
        ))}
      </View>
    ),
    education: data.education.length > 0 && (
      <View style={s.section} key="education">
        <Text style={s.sectionTitle}>Education</Text>
        {data.education.map((e) => (
          <View key={e.id} style={s.item} wrap={false}>
            <View style={s.row}>
              <Text style={s.itemTitle}>
                {e.degree}, {e.school}
              </Text>
              <Text style={s.small}>{period(e.start, e.end)}</Text>
            </View>
            {e.description && <Text>{e.description}</Text>}
          </View>
        ))}
      </View>
    ),
    skills: data.skills.length > 0 && (
      <View style={s.section} key="skills">
        <Text style={s.sectionTitle}>Skills</Text>
        <Text>{data.skills.join(", ")}</Text>
      </View>
    ),
    certificates: data.certificates.length > 0 && (
      <View style={s.section} key="certificates">
        <Text style={s.sectionTitle}>Certificates</Text>
        {data.certificates.map((c) => (
          <Text key={c.id} style={{ marginBottom: 3 }}>
            <Text style={s.itemTitle}>{c.title}</Text>
            {[c.issuer, c.year].filter(Boolean).length > 0 && `  ${[c.issuer, c.year].filter(Boolean).join(", ")}`}
          </Text>
        ))}
      </View>
    ),
  };

  return (
    <Document title={`${profile.name} – Resume`} author={profile.name} creator="Portfolio Builder">
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{profile.name}</Text>
        {profile.headline && <Text style={s.headline}>{profile.headline}</Text>}

        <View style={s.contact}>
          {profile.location && <Text>{profile.location}</Text>}
          {profile.email && (
            <Link src={`mailto:${profile.email}`} style={s.link}>
              {profile.email}
            </Link>
          )}
          {profile.phone && <Text>{profile.phone}</Text>}
          {links.map((url) => (
            <Link key={url} src={url} style={s.link}>
              {shortUrl(url)}
            </Link>
          ))}
        </View>

        {order.map((key) => blocks[key])}
      </Page>
    </Document>
  );
}

/** Builds the PDF file in memory and returns its bytes. */
export function renderResumePdf(data: PortfolioData) {
  return renderToBuffer(<ResumeDocument data={data} />);
}
