# Portfolio Builder — Architecture

This file explains **how the project is organised**. Read it before the viva:
it answers "where is X?" and "why did you do Y?".

## 1. Big picture

```
Browser ──► Next.js (App Router, runs on Vercel)
              │
              ├── Server Components  → read data directly from MongoDB
              ├── Server Actions     → save data (forms in the dashboard)
              ├── Route Handlers     → /api/* (auth, uploads, tracking, AI, PDF)
              │
              ├── MongoDB Atlas  (Mongoose models + Better Auth collections)
              ├── Better Auth    (login, sessions, roles, email verification)
              ├── Gmail / Resend (emails)
              ├── Cloudinary     (images)
              └── Google Gemini  (AI writing helper)
```

Every service has a **free tier**. Nothing in the code needs a credit card.

## 2. Folder structure

```
portfolio-builder/
├── src/
│   ├── app/                          # Pages and API routes (Next.js App Router)
│   │   ├── page.tsx                  # Landing page  "/"
│   │   ├── layout.tsx                # Root layout: fonts, theme, toaster
│   │   ├── globals.css               # Tailwind + colour tokens (light/dark)
│   │   ├── (auth)/                   # Auth pages share one split-screen layout
│   │   │   ├── layout.tsx            # Right side = components/auth/auth-showcase.tsx: two placeholder windows (wireframes of landing/template-wires.tsx)
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   └── reset-password/page.tsx
│   │   ├── dashboard/                # Logged-in area (sidebar layout)
│   │   │   ├── layout.tsx            # Checks session, shows sidebar
│   │   │   ├── page.tsx              # Overview: score, stats, QR, share link
│   │   │   ├── editor/page.tsx       # Portfolio editor + live preview
│   │   │   ├── analytics/page.tsx    # Charts (Recharts)
│   │   │   ├── messages/page.tsx     # Contact form inbox
│   │   │   ├── testimonials/page.tsx # Approve / reject testimonials
│   │   │   ├── blog/…                # List, new, edit posts (Markdown)
│   │   │   ├── team/page.tsx         # Team cards: everyone sees them, only admins edit
│   │   │   └── settings/page.tsx     # Username, publish, privacy, account
│   │   ├── admin/page.tsx            # Admin panel (admin role only)
│   │   ├── u/[username]/             # PUBLIC portfolio
│   │   │   ├── page.tsx              # The portfolio itself (3 templates)
│   │   │   ├── opengraph-image.tsx   # Auto-generated social share image (name, headline, skills)
│   │   │   └── blog/…                # Public blog list + post
│   │   ├── testimonial/[token]/page.tsx  # Testimonial request form
│   │   ├── team/edit/page.tsx        # Old address: redirects to /dashboard/team/edit
│   │   │   (api/team/photo/route.ts  # sets / removes a member's profile photo)
│   │   └── api/
│   │       ├── auth/[...all]/route.ts    # Better Auth endpoints
│   │       ├── upload/route.ts           # Image upload → Cloudinary
│   │       ├── track/route.ts            # Analytics events
│   │       └── resume/[username]/route.ts# Resume PDF download
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components (generated)
│   │   ├── auth/                     # Login/signup forms, social buttons
│   │   ├── dashboard/                # Sidebar, cards, charts; ui.tsx has the shared PageHeader / Panel / EmptyState / StatTile
│   │   ├── editor/                   # Editor: tabs, list editor, drag & drop, preview
│   │   ├── templates/                # minimal / modern / creative + shared parts
│   │   └── landing/                  # Home page: one file per section (hero, steps, templates, ...)
│   ├── lib/                          # Plain helper code (no UI)
│   │   ├── db.ts                     # MongoDB connection (cached)
│   │   ├── auth.ts                   # Better Auth server config
│   │   ├── auth-client.ts            # Better Auth browser client
│   │   ├── session.ts                # getSession / requireUser / requireAdmin
│   │   ├── email.ts                  # sendEmail() with Gmail or Resend
│   │   ├── email-templates.ts        # HTML for the 4 emails
│   │   ├── validations.ts            # All Zod schemas in one place
│   │   ├── portfolio.ts              # Load / create portfolios (server)
│   │   ├── portfolio-config.ts       # Section names, templates, colours, limits
│   │   ├── portfolio-theme.ts        # Light/dark + accent colours for templates
│   │   ├── cloudinary.ts             # uploadImage()
│   │   ├── ai.ts                     # Gemini call (fetch) + 20/day limit
│   │   ├── resume-pdf.tsx            # Resume PDF layout (@react-pdf/renderer)
│   │   ├── analytics.ts              # Aggregations for the charts
│   │   ├── request.ts                # IP hash, device + bot detection
│   │   ├── rate-limit.ts             # MongoDB based rate limiter
│   │   ├── completeness.ts           # Portfolio score + tips
│   │   ├── i18n.ts                   # Bangla / English dictionary
│   │   ├── team.ts                   # Group A members (landing page, metadata)
│   │   └── utils.ts
│   ├── models/                       # Mongoose models (one file each)
│   ├── actions/                      # Server Actions: portfolio, contact, messages, github, ai
│   └── proxy.ts                      # Redirects logged-out users away from /dashboard
├── .env.example                      # Every environment variable, explained
├── README.md                         # Setup + how to get each free API key
└── ARCHITECTURE.md                   # This file
```

## 3. Database models

Better Auth creates and manages its own collections. We only **add fields** to `user`.

### Managed by Better Auth
| Collection     | Purpose | Important fields |
|----------------|---------|------------------|
| `user`         | Accounts | `name`, `email`, `emailVerified`, `image`, `role` (`user`/`admin`), `banned`, `banReason` |
| `session`      | Logged-in sessions | `token`, `userId`, `expiresAt`, `ipAddress` |
| `account`      | Login methods | `providerId` (`credential`, `google`, `github`), hashed `password` |
| `verification` | Email verify + reset tokens | `identifier`, `value`, `expiresAt` |
| `rateLimit`    | Auth rate limiting | `key`, `count`, `lastRequest` |

### Our Mongoose models (`src/models`)
```
Portfolio            (one per user)
  userId          string   unique  → user._id
  username        string   unique  → used in /u/[username]
  status          "draft" | "published"
  isPrivate       boolean          → hidden from public even if published
  template        "minimal" | "modern" | "creative"
  theme           "light" | "dark"
  accentColor     string (hex, e.g. #1F7A5A)
  language        "en" | "bn"      → language of section titles on the public page
  profile         { name, headline, bio, avatarUrl, location, email, phone }
  skills          [string]          e.g. ["React", "Node.js"]
  education       [{ id, school, degree, start, end, description }]
  experience      [{ id, company, role, start, end, description }]
  projects        [{ id, title, description, imageUrl, tags[], liveUrl, repoUrl }]
  certificates    [{ id, title, issuer, year, url }]
  socials         { github, linkedin, twitter, facebook, website }
  sections        [{ key, visible }]   ← array order = display order (drag & drop)
  testimonialToken string             ← secret part of the request link

Testimonial
  userId, name, role, message, status ("pending" | "approved" | "rejected"), createdAt

Message              (contact form)
  userId, name, email, message, read, createdAt

AnalyticsEvent       (no IPs, no cookies)
  userId, type ("view" | "project_click"), projectId, device ("mobile" | "tablet" | "desktop"),
  referrer ("linkedin.com", "" = direct), createdAt
  index on (userId, createdAt)            TTL: rows older than 1 year are deleted

Post                 (blog)
  userId, title, slug, excerpt, content (Markdown), published, createdAt
  unique index on (userId, slug)

AiUsage              (AI daily limit)
  userId, day ("2026-11-30"), count       unique index on (userId, day)

TeamProfile          ("Meet Group A" cards, one per member)
  member (name, unique: one of the 8 in lib/team.ts, or a member an admin added),
  studentId, phone, photo (https link, Cloudinary), createdAt, updatedAt

RateLimit            (contact form, uploads, view counting, testimonial form, team form)
  _id ("<key>:<window start>"), count, expiresAt
  one document per key and time window   TTL index deletes old rows automatically
```

## 4. Page list

| URL | Who | What |
|-----|-----|------|
| `/` | everyone | Home: hero with live preview, numbers, steps, real-template stage, cards of published portfolios (`lib/showcase.ts`), features, FAQ, team, footer, EN / বাংলা |
| `/signup`, `/login` | guests | Email/password, Google, GitHub. After sign-up a "check your inbox" screen with a resend button |
| `/forgot-password`, `/reset-password` | guests | Password reset by email |
| `/dashboard` | users | Score + tips, quick stats, QR code, share link |
| `/dashboard/editor` | users | All sections, drag & drop order, live preview, Publish / Unpublish |
| `/dashboard/analytics` | users | Views per day, devices, referrers, top projects; 7 / 30 / 90 days |
| `/dashboard/messages` | users | Contact form inbox: reply, read / unread, delete |
| `/dashboard/testimonials` | users | Request link, approve / reject |
| `/dashboard/blog` | users | Write Markdown posts |
| `/dashboard/team` | users (edit buttons: admins only) | The Group A cards. Admins get "Add / edit team" and a pencil on each card |
| `/dashboard/settings` | users | Username, private mode, name, password, sessions |
| `/admin` | admins | Totals, user list, ban / unban, roles |
| `/u/[username]` | everyone | Public portfolio (SEO + OG image + contact form) |
| `/u/[username]/blog/[slug]` | everyone | Public blog post |
| `/testimonial/[token]` | anyone with link | Leave a testimonial |
| `/dashboard/team/edit` | admins only | Fill in a card for "Meet Group A": student ID, phone number, profile photo. Also add and remove members (`/team/edit` redirects here) |

## 5. Why these choices (viva answers)

- **Server Actions instead of many API routes** — a form calls a server function
  directly. Less code, and the function runs only on the server, so secrets stay safe.
- **Better Auth** — free, open source, stores everything in *our* MongoDB.
  It hashes passwords (scrypt), handles sessions, email verification, OAuth and roles.
- **Mongoose for app data** — schemas give structure and validation in MongoDB.
- **Zod** — validates every input on the server before it reaches the database.
- **Rate limiting in MongoDB** — Vercel runs many short-lived server instances,
  so an in-memory counter would reset. A MongoDB collection with a TTL index works everywhere.
- **Lists inside the portfolio document** — projects, experience, etc. are arrays
  inside one Portfolio document. A portfolio is always shown as a whole, so one
  read gets everything. (A separate collection would need joins.)

## 6. How the editor works

```
 MongoDB ──(server page loads it)──► PortfolioEditor (React state "data")
                                         │            │
                         every keystroke │            │ "Save" button
                                         ▼            ▼
                             PreviewPane re-renders   Zod check in browser
                             the REAL template        │
                                                      ▼
                                          savePortfolio() Server Action
                                          (checks session + Zod again)
                                                      │
                                                      ▼
                                                   MongoDB
```

- **One list editor for four lists.** `ListEditor` handles add / delete / move /
  expand. Experience, education, projects and certificates only pass a small
  config of their fields (`components/editor/list-tabs.tsx`).
- **Drag & drop** uses dnd-kit. The order of the `sections` array is the order
  on the page. It also works with the keyboard (Space, arrow keys, Space).
- **Errors** come from the same Zod schema on both sides, with keys like
  `projects.2.liveUrl`, so the right input turns red and its tab gets a dot.
- **Unsaved changes**: Ctrl+S saves, and the browser warns before leaving.

## 7. How templates work

- `PortfolioView` picks `MinimalTemplate`, `ModernTemplate` or `CreativeTemplate`.
- All three share section blocks from `templates/shared.tsx`; they differ in the
  layout and a `variant` that styles the same data differently.
- **Each template is a whole website**: a sticky header (name, section links, a
  "Get in touch" button, a menu button on small screens), a hero, the sections
  and a footer. The editor preview shows all of it. The shared header/footer
  pieces (buttons, links, stats, copyright line) live in `templates/chrome.tsx`.
- **Links between sections** use `SectionLink` (client component): it scrolls only
  inside the portfolio, so in the editor the preview moves and the editor page stays.
  `MobileMenu` is the phone menu (closes on Escape, outside click, or choosing a link).
  `HeaderNav` (client) also marks the section you are reading with `aria-current="location"`:
  on scroll it picks the last section above a line under the header, and it finds the
  scrolling box itself (the window on the public page, the preview box in the editor).
- **Projects:** Minimal is a ruled list, Modern is cards (the first one wide when the count is
  odd) and Creative is tiles (the first one coloured). Only the first 6 (or 7) show at first;
  the rest are behind a plain `<details>` "Show more projects" button, so a long list does not
  make the page endless. A project without a picture gets a cover: a gradient, one of four
  patterns, its first tag and its number.
- **Look and motion** (`globals.css`, the `pf-*` classes): frosted header, soft
  colour behind the hero, covers for projects without a picture, the sliding skills
  strip, a thin progress line under the header. Scroll animations are CSS only and are skipped for people who turned off animations.
- **Own colours:** a portfolio's light/dark mode and accent colour are chosen by
  its owner, not by the visitor. So templates use `pf-*` colours
  (`bg-pf-bg`, `text-pf-accent-text`…) that read CSS variables set on the
  template root by `portfolioThemeStyle()`. The accent colour used for text is
  automatically darkened or lightened when it would be hard to read.
- **Container queries:** templates use `@3xl:` instead of `md:`. They react to
  their own width, so they look right in the narrow editor preview AND full screen.
- **Empty sections hide themselves**, so a new portfolio never shows blank headings.
- **Who can see `/u/[username]`:** everyone if published and not private; the owner
  always (with a banner); anyone else gets a 404, so nobody learns a draft exists.

### The home page

`app/page.tsx` only fetches the session, the language and the showcase list and puts the
sections in order; each section is a component in `components/landing` (`hero`, `stats`, `steps`,
`templates-section`, `portfolio-showcase`, `features`, `faq`, `team-section`, `closing-cta`,
`site-header`, `site-footer`). All text comes from `landing` in `lib/i18n.ts`, in English and
Bangla. The templates band, the closing panel and the footer share a dark "ink" colour
(`bg-ink`, `lib/` tokens in `globals.css`), so they look the same in light and dark mode.
`template-stage.tsx` is the only client part of the band: the three REAL templates are drawn
on the server and it just shows one at a time.

### Portfolio cards on the home page

`lib/showcase.ts` returns the newest published, non-private portfolios of users who are not
banned (the same rule as the sitemap). The home page draws each one with the REAL template,
scaled down (`components/landing/portfolio-showcase.tsx`); a card shows no email or phone
number, and the whole card is one link to `/u/name`. The list is kept for one minute, gives up
after 2.5 seconds, and the section simply disappears when there is nothing to show, so the
home page never breaks because of it.

## 8. Contact form

```
Visitor fills form ──► sendContactMessage() Server Action (via useActionState)
                          1. honeypot field filled? → pretend success (bot)
                          2. Zod check (name, email, message)
                          3. portfolio public? owner not banned?
                          4. rate limits (per visitor, per portfolio)
                          5. Message.create()  → owner's inbox
                          6. sendEmail() to the owner's ACCOUNT email, replyTo = visitor
```

In the editor preview the form is shown disabled (no username is passed).

## 9. Analytics

```
Public page ──► <AnalyticsTracker> (client, renders nothing)
                  • on load: sendBeacon("/api/track", { type: "view", referrer })
                  • on click of any [data-project-id] link: { type: "project_click" }
                          │
                          ▼
             /api/track  → skip bots, skip the owner, skip drafts
                         → 1 view per visitor per 30 min (hashed IP in RateLimit)
                         → AnalyticsEvent.create({ device, referrer })
                          │
                          ▼
     /dashboard/analytics → MongoDB aggregation ($match → $group → $sort)
                         → Recharts area chart (views/day) + bar chart (devices)
                         → bar lists (referrers, top projects) + a data table
```

- Templates do not contain tracking code: project links only carry a
  `data-project-id` attribute, and one click listener on the page does the rest
  ("event delegation"). So the editor preview never sends analytics.
- Days are grouped in Bangladesh time (`Asia/Dhaka`) and empty days are filled
  with 0, so the line chart has no gaps.

## 10. SEO

| Piece | File | What it does |
|-------|------|--------------|
| Title + description | `u/[username]/page.tsx` → `generateMetadata` | Name and headline in Google results |
| Share image | `u/[username]/opengraph-image.tsx` | 1200×630 PNG with name, headline, skills, accent colour |
| Share image of the site | `app/opengraph-image.jpg` (+ `.alt.txt`) | A real 1200×630 screenshot of the home page (header + hero), shown when the home link is shared on WhatsApp, Facebook, etc. It is a picture, so it does not change by itself: take it again after a big change to the header or hero (open the live home page in a 1200×630 window, signed out, English, light theme) and keep the file under about 300 KB, because WhatsApp skips bigger previews |
| Structured data | JSON-LD `Person` in the same page | Tells Google the page is about a person |
| Sitemap | `app/sitemap.ts` → `/sitemap.xml` | Lists every public portfolio |
| Robots | `app/robots.ts` → `/robots.txt` | Keeps `/dashboard`, `/admin`, `/api` out of search |
| Hidden pages | `robots: noindex` | Drafts / private portfolios are never indexed |

## 11. GitHub import

`fetchGithubRepos()` (Server Action) calls GitHub's public REST API
`GET /users/<name>/repos`, drops forks and archived repos, and sorts by stars.
The dialog turns each ticked repo into a project in the editor's state:

| GitHub field | Project field |
|--------------|---------------|
| `name` (`bus-tracker`) | `title` ("Bus Tracker") |
| `description` | `description` |
| `language` + `topics` | `tags` (max 8) |
| `homepage` | `liveUrl` |
| `html_url` | `repoUrl` |

Repos that are already in the portfolio (same `repoUrl`) cannot be added twice.
Nothing is saved until the user presses **Save**.

## 12. AI helper

```
AI button ──► writeWithAi() Server Action
                1. logged in?  GEMINI_API_KEY set?  Zod check
                2. reserveAiUse(): ONE atomic update "count < 20 → count + 1"
                   (50 clicks at the same moment still cannot pass 20)
                3. buildPrompt(): facts from the editor + the user's text
                4. generateText(): fetch Gemini generateContent (key in header)
                5. on failure refundAiUse(): −1, so only successful answers count
```

- **Grounding:** the prompt only includes facts the user typed (name, skills,
  project titles, roles) and says "never invent facts". User text is wrapped in
  `<text>` tags and the system instruction says it is content, not instructions.
- **"Today"** is counted in Bangladesh time; old AiUsage rows delete themselves
  after 7 days (TTL index).
- The result is only a **suggestion**: the user reads it and clicks *Use this text*.

## 13. Resume PDF

`/api/resume/<username>` loads the portfolio, checks who may see it, and calls
`renderResumePdf()`. That file uses `@react-pdf/renderer`: `<Document>`,
`<Page>`, `<View>`, `<Text>` look like React but draw a PDF. The section order
and on/off switches are the same as on the web page; testimonials and contact
are left out. The response has `Content-Disposition: attachment`, so the browser
downloads it.

## 14. Completeness score

`getCompleteness(data, status)` in `lib/completeness.ts` is a pure function
(no database), so the same code runs on the Overview page (server) and live in
the editor header (browser).

| Check | Points |
|-------|--------|
| Profile photo | 10 |
| Headline | 10 |
| Bio of 100+ characters | 15 |
| 5+ skills | 10 |
| 3+ projects (partial points per project) | 20 |
| A project screenshot | 5 |
| Education or experience | 10 |
| 2+ social links (1 link = 5) | 10 |
| Public email | 5 |
| Published | 5 |
| **Total** | **100** |

Tips are the unfinished checks sorted by missing points, so the biggest win
comes first. Each tip links to the right editor tab (`/dashboard/editor?tab=projects`).


## 15. Bangla / English

- `lib/i18n.ts` holds two dictionaries with the same shape (`en`, `bn`).
  TypeScript makes sure the Bangla one has every key.
- **App pages** (landing, sidebar, menus) use the visitor's choice. The
  `EN | বাংলা` toggle calls the `setLanguage` Server Action, which saves a `lang`
  cookie; the root layout reads it and sets `<html lang>`.
- **Public portfolios** use the OWNER's choice (`portfolio.language`, Design tab),
  because the titles should match the language the content is written in.
- Both fonts (Anek Bangla, Hind Siliguri) contain Bangla letters. The editor forms
  stay in English on purpose (technical words).

## 16. Testimonials

```
Owner shares /testimonial/<32-char secret> ──► visitor fills the form
   submitTestimonial(): honeypot → Zod → token valid? owner not banned?
                        → 3 per hour per visitor → Testimonial { status: "pending" }
Owner: Dashboard → Testimonials → Approve / Reject / Hide / Delete
Public page: only status "approved" is shown (newest 12)
```
"New link" replaces the secret, so an over-shared link stops working.

## 16b. Team cards ("Meet Group A")

```
lib/team.ts          the 8 names + known student IDs (base list, in code)
/dashboard/team/edit pick a name; fill student ID and phone number; choose a profile photo (admins only)
   saveTeamProfile():       lib/team-access.ts checkTeamAccess() → Zod → TeamProfile upsert
   POST /api/team/photo:    checkTeamAccess() → member exists? → JPG/PNG/WebP ≤ 2 MB → Cloudinary
                            → saved on the card at once (or remove=1 to delete the link)
   deleteTeamMember():      requireAdmin(); only members an admin added, never the 8 in lib/team.ts
checkTeamAccess():   admin (session role "admin", checked on the server) → allowed
                     logged out → 401, any other user → 403
lib/team-profiles.ts getTeam() = base list + saved TeamProfile on top + members an admin added
                     (falls back to the base list if the database is slow or down); used by the home page
```

What the home page shows (`components/landing/team-section.tsx`, `team-grid.tsx`): one photo card per
member with the profile photo, name and student ID (and the phone number once it is added, as a `tel:` link).
A member with no student ID shows the placeholder `0000` (`DUMMY_STUDENT_ID` in `lib/team.ts`; it is never saved).
A member without a photo gets their initials on the site's dark green, so the grid still looks tidy.
Photo links are only used when they are https and from Cloudinary, Google or GitHub (`safePhoto()`).

- **Admins only:** an "Add / edit team" button in the section header and a pencil on each photo
  (it opens `/dashboard/team/edit?member=<name>`). The same cards are in the dashboard sidebar (**Team**,
  `/dashboard/team`): every logged-in user can look, only admins see the buttons. `app/page.tsx` passes `isAdmin` (session role) down, so
  the button and pencils are simply not in the HTML for everyone else. The checks that matter are in
  the page, the Server Actions and the photo route, because hiding a button is not security.
- The photo route is a Route Handler and not a Server Action because Server Actions only accept
  1 MB by default and photos may be 2 MB.
- Replacing or removing a photo does not delete the old file from Cloudinary (it only drops the link).

The student ID and phone number are public (on purpose).

## 17. Blog

- `Post` documents hold Markdown text. `react-markdown` turns it into HTML
  without allowing raw HTML (no script injection); `remark-gfm` adds tables.
- The slug is made from the title (`My First Hackathon` → `my-first-hackathon`)
  and must be unique per user (unique index on `userId + slug`).
- `/u/<user>/blog` and `/u/<user>/blog/<slug>` use the portfolio's own colours
  (`BlogShell`) and the `prose` styles from `@tailwindcss/typography`.
- The newest 3 published posts also appear in the portfolio's *Blog* section.

## 18. Admin panel

- An `ADMIN_EMAILS` address becomes admin only after the mailbox owner proves
  it (`lib/auth.ts`): a Google / GitHub sign-up with a verified email, or a
  password reset. The email + password sign-up form alone never gives the role.
- `requireAdmin()` in the layout AND the page, then Better Auth's admin plugin
  checks the role a third time inside `banUser`, `setRole`, `removeUser`.
- Ban = Better Auth sets `banned: true` and deletes the user's sessions;
  `getVisiblePortfolio()` then returns 404 for their pages.
- Delete removes the user's portfolio, posts, messages, testimonials,
  analytics and AI usage first, then the account itself.
- User search uses a regex with special characters escaped (`escapeRegex`).

## 19. Production hardening (Step 6)

| What | Where | Why |
|------|-------|-----|
| Security headers | `next.config.ts` → `headers()` | Block clickjacking and MIME sniffing, force HTTPS |
| Error boundary | `app/error.tsx`, `app/dashboard/error.tsx` | Friendly page + error id instead of a blank screen; details stay in the server log |
| Loading skeleton | `app/dashboard/loading.tsx` | Instant feedback while MongoDB answers |
| Self-service deletion | Better Auth `user.deleteUser` + `beforeDelete` → `lib/user-data.ts` | Users can remove all their data |
| Service status | `getServiceStatus()` in `lib/admin.ts` | Shows which env variables are missing after a deploy, without revealing them |
| Node version | `package.json` → `engines` | Next.js 16 needs Node 20.9+ |