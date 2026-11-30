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
              ├── Resend         (emails)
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
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   ├── verify-email/page.tsx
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
│   │   │   └── settings/page.tsx     # Username, publish, privacy, account
│   │   ├── admin/page.tsx            # Admin panel (admin role only)
│   │   ├── u/[username]/             # PUBLIC portfolio
│   │   │   ├── page.tsx              # The portfolio itself (3 templates)
│   │   │   ├── opengraph-image.tsx   # Auto-generated social share image
│   │   │   └── blog/…                # Public blog list + post
│   │   ├── testimonial/[token]/page.tsx  # Testimonial request form
│   │   └── api/
│   │       ├── auth/[...all]/route.ts    # Better Auth endpoints
│   │       ├── upload/route.ts           # Image upload → Cloudinary
│   │       ├── track/route.ts            # Analytics events
│   │       ├── ai/route.ts               # Gemini helper (20/day limit)
│   │       ├── github/route.ts           # Fetch public repos
│   │       └── resume/[username]/route.ts# Resume PDF download
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components (generated)
│   │   ├── auth/                     # Login/signup forms, social buttons
│   │   ├── dashboard/                # Sidebar, cards, charts
│   │   ├── editor/                   # One form per portfolio section
│   │   ├── templates/                # minimal / modern / creative
│   │   └── landing/                  # Landing page parts
│   ├── lib/                          # Plain helper code (no UI)
│   │   ├── db.ts                     # MongoDB connection (cached)
│   │   ├── auth.ts                   # Better Auth server config
│   │   ├── auth-client.ts            # Better Auth browser client
│   │   ├── session.ts                # getSession / requireUser / requireAdmin
│   │   ├── email.ts                  # sendEmail() with Resend
│   │   ├── email-templates.ts        # HTML for the 4 emails
│   │   ├── validations.ts            # All Zod schemas in one place
│   │   ├── rate-limit.ts             # MongoDB based rate limiter
│   │   ├── completeness.ts           # Portfolio score + tips
│   │   ├── i18n.ts                   # Bangla / English dictionary
│   │   └── utils.ts
│   ├── models/                       # Mongoose models (one file each)
│   ├── actions/                      # Server Actions (save data)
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
  profile         { name, headline, bio, avatarUrl, location, email, phone }
  skills          [{ name, level 1-5 }]
  education       [{ school, degree, startYear, endYear, description }]
  experience      [{ company, role, startDate, endDate, description }]
  projects        [{ _id, title, description, imageUrl, tags[], liveUrl, repoUrl }]
  certificates    [{ title, issuer, year, url }]
  socials         { github, linkedin, twitter, facebook, website }
  sections        [{ key, visible }]   ← array order = display order (drag & drop)
  testimonialToken string             ← secret part of the request link

Testimonial
  userId, name, role, message, status ("pending" | "approved" | "rejected"), createdAt

Message              (contact form)
  userId, name, email, message, read, createdAt

AnalyticsEvent
  userId, type ("view" | "project_click"), projectId?, device ("mobile" | "tablet" | "desktop"), createdAt

Post                 (blog)
  userId, title, slug, excerpt, content (Markdown), published, createdAt
  unique index on (userId, slug)

AiUsage              (AI daily limit)
  userId, day ("2026-11-30"), count       unique index on (userId, day)

RateLimit            (contact form, testimonial form, uploads)
  key, count, expiresAt                   TTL index deletes old rows automatically
```

## 4. Page list

| URL | Who | What |
|-----|-----|------|
| `/` | everyone | Landing page with a live template preview |
| `/signup`, `/login` | guests | Email/password, Google, GitHub |
| `/verify-email` | guests | "Check your inbox" + resend link |
| `/forgot-password`, `/reset-password` | guests | Password reset by email |
| `/dashboard` | users | Score + tips, quick stats, QR code, share link |
| `/dashboard/editor` | users | All sections, drag & drop order, live preview |
| `/dashboard/analytics` | users | Views, project clicks, devices (charts) |
| `/dashboard/messages` | users | Messages from the contact form |
| `/dashboard/testimonials` | users | Request link, approve / reject |
| `/dashboard/blog` | users | Write Markdown posts |
| `/dashboard/settings` | users | Username, publish, private, delete account |
| `/admin` | admins | Totals, user list, ban / unban, roles |
| `/u/[username]` | everyone | Public portfolio (SEO + OG image + contact form) |
| `/u/[username]/blog/[slug]` | everyone | Public blog post |
| `/testimonial/[token]` | anyone with link | Leave a testimonial |

## 5. Why these choices (viva answers)

- **Server Actions instead of many API routes** — a form calls a server function
  directly. Less code, and the function runs only on the server, so secrets stay safe.
- **Better Auth** — free, open source, stores everything in *our* MongoDB.
  It hashes passwords (scrypt), handles sessions, email verification, OAuth and roles.
- **Mongoose for app data** — schemas give structure and validation in MongoDB.
- **Zod** — validates every input on the server before it reaches the database.
- **Rate limiting in MongoDB** — Vercel runs many short-lived server instances,
  so an in-memory counter would reset. A MongoDB collection with a TTL index works everywhere.
