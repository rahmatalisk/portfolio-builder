# Portfolio Builder

A full-stack web app where students and developers build a personal portfolio,
pick a template and share it at `/u/their-name`. Built with **free services only**.

**Database Management course project by Group A – University of South Asia, Dhaka.**

## Team (Group A)

| # | Name | Student ID |
|---|------|------------|
| 1 | Rahmat Ali | 261-0322-006 |
| 2 | Md. Eleous | 261-0030-028 |
| 3 | Md. Masfiqur Rahman | 261-0167-028 |
| 4 | Md Al-Fahad | 261-0166-028 |
| 5 | Md Kamruzzaman | 261-0440-028 |
| 6 | Forkan Hossen Shanto | 261-0402-006 |
| 7 | Mostafizur Rahman | – |
| 8 | Rakib Hasan | 261-0212-028 |

The "Meet Group A" section of the home page has one photo card per member: profile photo, name,
student ID and phone number. Cards are changed at **`/dashboard/team/edit`** (the photo needs the `CLOUDINARY_*` keys):

- Every logged-in user can also see the cards in the dashboard (**Team** in the sidebar).
- **Only admins** can change them. They see an **Add / edit team** button in that section and on the Team page (nobody
  else does) and a pencil on each card. They can edit any card, choose profile photos, add new members and remove the
  ones they added. The server checks the admin role on every save and every photo upload.

> Read [ARCHITECTURE.md](ARCHITECTURE.md) for the folder structure, database
> models, page list and the reasons behind each choice.
>
> **For the Database Management viva and demo:** the basic questions with answers, the ER diagram, the indexes, demo queries and
> the questions that come up screen by screen (every answer also in Bangla) are at the end of this file: [Database questions and answers](#database-questions-and-answers-for-the-viva).

## Tech stack

| Part | Tool | Free? |
|------|------|-------|
| Framework | Next.js 16 (App Router) + TypeScript | Yes, open source |
| Styling | Tailwind CSS v4 + shadcn/ui | Yes, open source |
| Database | MongoDB Atlas (M0 cluster) + Mongoose | Yes, free forever tier |
| Auth | Better Auth (email/password, Google, GitHub) | Yes, open source |
| Email | Gmail or Resend | Yes, free |
| Images | Cloudinary | Yes, free plan |
| AI | Google Gemini API | Yes, free tier |
| Validation / charts | Zod / Recharts | Yes, open source |
| Hosting | Vercel (Hobby) | Yes, free plan |

No step needs a credit card.

## Build progress

- [x] **Step 1** – Setup, auth (email, Google, GitHub, verification, reset, roles), emails
- [x] **Step 2** – Portfolio editor, live preview, drag & drop sections, image upload, 3 templates, public page, draft/publish, private mode
- [x] **Step 3** – Contact form + email alert + inbox, analytics with charts, QR code, SEO (share images, JSON-LD, sitemap, robots)
- [x] **Step 4** – GitHub import, AI writing helper (20/day), resume PDF, completeness score with tips
- [x] **Step 5** – Markdown blog, testimonial request link + approval, Bangla/English toggle, admin panel (stats, search, ban, roles, delete), landing redesign
- [x] **Step 6** – Final check (security headers, error pages, account deletion, service status) and deploy guide

## The 20 features and where to find them

| # | Feature | Where to see it | Main files |
|---|---------|-----------------|------------|
| 1 | Auth: email, Google, GitHub, verification, reset, roles | `/signup`, `/login`, `/forgot-password` | `lib/auth.ts`, `components/auth/*` |
| 2 | Portfolio editor with live preview | Dashboard → Editor | `components/editor/portfolio-editor.tsx` |
| 3 | Drag & drop sections, show/hide, image upload | Editor → Sections; photo/screenshot buttons | `sections-tab.tsx`, `api/upload/route.ts` |
| 4 | 3 templates, dark/light, accent colour | Editor → Design | `components/templates/*`, `lib/portfolio-theme.ts` |
| 5 | Public page with SEO + OG image | `/u/your-name` | `app/u/[username]/page.tsx`, `opengraph-image.tsx` |
| 6 | Draft / publish, private mode | Editor → Publish; Settings → Portfolio | `actions/portfolio.ts` |
| 7 | Contact form emailed to owner | Contact section of a public page | `actions/contact.ts` |
| 8 | Welcome, verification, reset, new-message emails | Your inbox (or the server log) | `lib/email-templates.ts` |
| 9 | Analytics: views, clicks, devices, charts | Dashboard → Analytics | `api/track/route.ts`, `lib/analytics.ts` |
| 10 | GitHub import | Editor → Projects → Import from GitHub | `actions/github.ts`, `github-import.tsx` |
| 11 | AI helper, 20 per day | "Write / Improve with AI" buttons | `actions/ai.ts`, `lib/ai.ts` |
| 12 | Resume PDF | Editor → PDF, Overview, public page footer | `lib/resume-pdf.tsx` |
| 13 | QR code | Dashboard → Overview | `components/dashboard/qr-card.tsx` |
| 14 | Completeness score with tips | Overview; editor header | `lib/completeness.ts` |
| 15 | Markdown blog | Dashboard → Blog; `/u/your-name/blog` | `actions/blog.ts`, `components/markdown.tsx` |
| 16 | Testimonial request link + approval | Dashboard → Testimonials | `actions/testimonials.ts` |
| 17 | Bangla / English | `EN \| বাংলা` switch; Editor → Design | `lib/i18n.ts` |
| 18 | Admin panel | `/admin` (admins only) | `app/admin/page.tsx`, `actions/admin.ts` |
| 19 | Security | Everywhere (see the security sections below) | `lib/validations.ts`, `lib/rate-limit.ts`, `next.config.ts` |
| 20 | Responsive design | Any page on a phone | Tailwind breakpoints + container queries |

## Run it on your computer

You need **Node.js 20 or newer** (`node -v` to check).

```bash
# 1. Install packages
npm install

# 2. Create your settings file
cp .env.example .env.local        # Windows: copy .env.example .env.local

# 3. Fill in .env.local (see "Get the free API keys" below)
#    Minimum to start: MONGODB_URI and BETTER_AUTH_SECRET

# 4. Start the app
npm run dev
```

Open http://localhost:3000.

**No email key yet?** Leave the `GMAIL_*` values and `RESEND_API_KEY` empty. The
app prints every email (with its verification or reset link) in the terminal
where `npm run dev` runs.
Click the link there to verify your account.

## Get the free API keys

### 1. MongoDB Atlas (database) – required

1. Sign up at https://www.mongodb.com/cloud/atlas/register.
2. Create a cluster and choose the **free M0** tier.
3. **Database Access** → *Add New Database User* → pick a username and password.
4. **Network Access** → *Add IP Address* → *Allow access from anywhere* (`0.0.0.0/0`).
   Vercel uses changing IP addresses, so this is needed after deploying.
5. **Clusters** → *Connect* → *Drivers* → copy the connection string.
6. Replace `<password>` with your password, and add a database name before the `?`:

```
MONGODB_URI=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority
```

Better Auth creates its collections (`user`, `session`, `account`, `verification`, `rateLimit`) automatically.

### 2. Better Auth secret – required

Any long random string. Generate one:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Put it in `BETTER_AUTH_SECRET`. Use a different secret in production.

### 3. Google login – optional

1. Go to https://console.cloud.google.com and create a project.
2. **APIs & Services → OAuth consent screen**: choose *External*, fill in the app
   name and your email, and add yourself as a *test user*.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   - Application type: *Web application*
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
   - After deploying, add `https://YOUR-APP.vercel.app/api/auth/callback/google` too.
4. Copy the Client ID and Client secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

The Google button appears on the login page only when both values are set.

### 4. GitHub login – optional

1. Go to https://github.com/settings/developers → **OAuth Apps → New OAuth App**.
2. Homepage URL: `http://localhost:3000`
3. Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Click **Generate a new client secret**, then copy both values into
   `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.

A GitHub OAuth app allows only one callback URL, so create a **second** app for
your Vercel URL when you deploy.

### 5. Emails – optional in development

Use **one** of these. When both are set, Gmail is used.

#### Gmail: free, no domain needed, reaches anyone

1. Use a Gmail account made for the project if you do not want your own address
   shown as the sender.
2. In that account turn on **2-Step Verification**
   (https://myaccount.google.com/security).
3. Create an **App password** at https://myaccount.google.com/apppasswords.
4. Put the address in `GMAIL_USER` and the 16-letter password in
   `GMAIL_APP_PASSWORD`. Never use your normal Gmail password.

Gmail limits how many emails an account can send per day (a few hundred), and
may pause an account that sends too much. Enough for a university project, not
for a large site.

#### Resend: needs your own domain to reach other people

1. Sign up at https://resend.com.
2. **API Keys → Create API Key** → copy it into `RESEND_API_KEY`.
3. Keep `EMAIL_FROM="Portfolio Builder <onboarding@resend.dev>"`.

**Free plan limit to know for your demo:** without your own verified domain,
Resend only delivers to the email address you signed up to Resend with.
Sign up to the app with that same address when you demo emails. To email
anyone, verify a domain you own in Resend and change `EMAIL_FROM`.

The app sends four emails: welcome, email verification, password reset and
new contact message (Step 3).

### 6. Cloudinary (images) – needed from Step 2

Sign up at https://cloudinary.com. The dashboard shows your **Cloud name**,
**API Key** and **API Secret**. Copy them into the three `CLOUDINARY_*` values.

Without these keys everything works except the **Upload** buttons, which say
"Image upload is not set up yet". Images go into one folder per user
(`portfolio-builder/<userId>`), and very large photos are shrunk to 1600 px.

## Try the editor (Step 2)

1. Log in and open **Editor** in the sidebar. Your portfolio is created
   automatically with a username made from your name.
2. Fill in the tabs. The preview on the right updates as you type
   (on a phone, switch between **Edit** and **Preview**).
3. **Sections** tab: drag the handles to reorder, switch sections on or off.
4. **Design** tab: pick a template, light or dark, and an accent colour.
5. Click **Save** (or press Ctrl+S), then **Publish**.
6. Open `/u/your-username`. Change the username or make it private in **Settings**.

## Try contact, analytics and QR (Step 3)

Your own visits are **not counted**, so test as a visitor:

1. Publish your portfolio, then open `/u/your-username` in a **private / incognito
   window** (or on your phone).
2. Click a project's "Live site" or "Code" link → counted as a project click.
3. Send a message with the contact form → it appears in **Messages** (with an
   unread badge in the sidebar) and you get a "New message" email.
4. Open **Analytics** in the dashboard: views per day, devices, where visitors
   came from, most clicked projects. Switch between 7, 30 and 90 days.
5. The **Overview** page has your QR code. "Download PNG" saves a 1024 px image.

The same visitor counts as one view per 30 minutes, so refreshing does not
inflate the numbers.

## Try GitHub import, AI, PDF and score (Step 4)

1. **Editor → Projects → Import from GitHub.** Your GitHub username is filled in
   from your GitHub social link. Tick repositories → *Add projects* → **Save**.
   Name, description, language/topics and links are copied over.
2. **Write / Improve with AI** next to *Bio* and every project *Description*.
   Pick English or বাংলা, press *Generate*, then *Use this text*. 20 requests per
   user per day; only successful answers count.
3. **Resume PDF:** the *PDF* button in the editor, *Resume PDF* on the Overview,
   and *Download resume (PDF)* at the bottom of public portfolios. It uses the
   **saved** portfolio, in your section order. Write it in English: the PDF font
   has no Bangla letters.
4. **Completeness score** on the Overview (0–100) with the biggest wins first.
   *Fix* opens the right editor tab. The editor header shows the score live. Share images: paste your link into
https://www.opengraph.xyz after deploying to see the preview card.

### 7. Google Gemini (AI helper) – needed from Step 4

Open https://aistudio.google.com/apikey, sign in with Google and click
**Create API key**. Copy it into `GEMINI_API_KEY`.

The app uses the free-tier model `gemini-3.5-flash-lite`. If Google renames or
retires it, put the new model name in `GEMINI_MODEL` (see the model list in
Google AI Studio). Without a key the AI buttons show "not set up yet".

### 8. GitHub token – optional (Step 4)

GitHub import works without a token (60 requests per hour). For more, create a
token at https://github.com/settings/tokens (classic, **no scopes needed** for
public repos) and put it in `GITHUB_TOKEN`.

## Try blog, testimonials, Bangla and admin (Step 5)

1. **Blog:** Dashboard → Blog → *New post*. Write in Markdown, check *Preview*,
   switch on *Published*, Save. Posts appear at `/u/your-name/blog`, and the 3
   newest show in the portfolio's *Blog* section.
2. **Testimonials:** Dashboard → Testimonials → copy your request link and send it
   to a teacher or teammate. Their testimonial waits as *pending* (red badge in the
   sidebar) until you press *Approve*. *New link* makes the old link stop working.
3. **Bangla / English:** the `EN | বাংলা` switch on the landing page and in the
   dashboard sidebar changes the language of the home page, the menus and the
   sidebar (saved in a cookie). The dashboard forms and pages stay in English. For
   your public page, choose the language of the section titles in Editor → Design.
4. **Admin panel** (`/admin`, admins only): totals, user search, ban with a reason
   (logs the user out and hides their portfolio), unban, make / remove admin, and
   delete a user with all their data.

## Make yourself an admin

1. Add your email to `ADMIN_EMAILS` in `.env.local` and restart the app.
   Several admins: `ADMIN_EMAILS=a@x.com,b@y.com`.
2. Prove the email is yours, in one of two ways:
   - **Email and password:** sign up and verify the email as usual, then use
     **Forgot password** on the login page and set a new password. Log in with it.
     (Already signed up? Just do the Forgot password step.)
   - **Google / GitHub:** if you have no account yet, sign up with that button.
     The account is an admin at once.

Why the extra step? Anyone can type your email into the sign-up form. If that
alone gave the admin role, a stranger could create the account with their own
password and wait for you to click the verification link. Resetting the password
replaces whatever password was there and logs out every other device.

While an email stays in `ADMIN_EMAILS`, resetting its password makes that
account an admin again, even after "remove admin" in the admin panel.

## Security in Step 1

- Passwords are hashed with **scrypt** by Better Auth, never stored as text.
- Sessions use **httpOnly cookies**, so page scripts cannot read them.
- **Rate limits** (stored in MongoDB): 5 logins, 3 sign-ups per minute per IP;
  3 reset or verification emails per 5 minutes.
- **Zod** checks every form in the browser and Better Auth checks again on the server.
- Users must **verify their email** before they can log in.
- Redirects after login only go to pages on this site (no open redirects).
- Visitor text in emails is escaped, so nobody can inject HTML.

## Security added in Step 2

- Every Server Action checks the session first and only updates the portfolio
  whose `userId` matches the logged-in user.
- The whole portfolio is validated with Zod in the browser AND on the server
  (lengths, link format, max items).
- Images can only come from Cloudinary, Google or GitHub. Pasted image links are rejected.
- Uploads: logged-in users only, JPG/PNG/WebP/GIF, max 2 MB, 30 per hour.
- Drafts and private portfolios return 404 to everyone except the owner.

## Security and privacy added in Step 3

- **Contact form spam protection:** a hidden "honeypot" field that bots fill in,
  Zod validation, and rate limits (5 messages per visitor per hour, 50 per
  portfolio per day).
- Visitor text is escaped in the email, and "Reply" goes to the visitor.
- **Analytics stores no personal data:** no IP addresses, no cookies. Rate-limit
  keys use a one-way hash of the IP. Events older than one year are deleted
  automatically (MongoDB TTL index).
- Bots and link-preview robots are not counted.
- Inbox actions only touch messages whose `userId` is the logged-in user.

## Security added in Step 4

- **AI:** logged-in users only, 20 successful requests per day (stored in
  MongoDB), input length checked with Zod, the API key is sent in a header from
  the server and never reaches the browser. The prompt tells the model to treat
  user text as content, not instructions, and never to invent facts.
- **GitHub import:** username checked with a regex, 20 searches per hour per user,
  only public data is read.
- **Resume PDF:** drafts and private portfolios only for their owner; 20 PDFs per
  visitor per hour, because making a PDF costs server time.

## Security added in Step 5

- **Blog:** Markdown is rendered without raw HTML, so posts cannot inject scripts.
  Drafts are only visible to their author.
- **Testimonials:** the link contains a random 32-character secret, the page is
  `noindex`, there is a honeypot and a limit of 3 per visitor per hour, and
  nothing is shown before the owner approves it.
- **Admin:** every action checks the admin role twice (our `requireAdmin()` and
  Better Auth's admin plugin), admins cannot ban or delete themselves, and search
  text is escaped before it is used in a database query.
- **Banned users** cannot log in; their portfolio, blog and testimonial link return 404
  and they are removed from the sitemap.

## Security and quality added in Step 6

- Security headers on every page (`next.config.ts`): no MIME sniffing, no
  embedding in other sites (clickjacking), HTTPS only, camera/microphone/location off.
- Users can delete their own account (Settings). Their portfolio, posts,
  messages, testimonials, analytics and AI usage are deleted with it.
- Banned users' resume PDF and share image are hidden too.
- Friendly error page with an error id (matches the server log) and a loading
  skeleton for dashboard pages.
- Admin panel → **Services** shows which free services are set up (yes / no only,
  keys are never shown).
- An independent code review found no high-severity issues; these were fixed:
  - Testimonial and contact Server Actions check that their arguments are plain
    text, so a MongoDB operator like `{ "$ne": "" }` cannot be sent instead of the secret token.
  - The AI daily limit is reserved with one atomic database update, so many
    clicks at the same moment cannot pass 20.
  - The contact form checks the per-visitor limit first, so one spammer cannot
    use up the owner's daily limit.
  - Rate limits use one document per key and time window (no overshoot in bursts).
  - Sign-up, name and new-password rules are now also checked on the server
    (Better Auth `hooks.before` with the same Zod schemas).
  - IP hashes use a secret key (HMAC); GitHub is no longer auto-linked by email;
    long names can no longer create a username ending in "-"; duplicate-key
    races return friendly messages; deleting an account also deletes its Cloudinary images.

## Deploy to Vercel (free)

Do this once everything works on your computer.

### 1. Put the code on GitHub

Create an **empty** repository on https://github.com/new (no README), then in
the project folder:

```bash
git add .
git commit -m "Portfolio Builder"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/portfolio-builder.git
git push -u origin main
```

`.env.local` is in `.gitignore`, so your secret keys are **not** uploaded.

### 2. Import the project into Vercel

1. Sign up at https://vercel.com with your GitHub account (Hobby plan = free).
2. **Add New… → Project** → pick `portfolio-builder` → **Import**.
3. Framework preset: **Next.js** (detected automatically). Leave the build settings as they are.
4. Open **Environment Variables** and add every line from your `.env.local`,
   with these changes:

| Variable | Value on Vercel |
|----------|-----------------|
| `NEXT_PUBLIC_APP_URL` | `https://YOUR-APP.vercel.app` (no slash at the end) |
| `BETTER_AUTH_URL` | the same `https://YOUR-APP.vercel.app` |
| `BETTER_AUTH_SECRET` | a **new** secret (run the `node -e …` command again) |
| `MONGODB_URI`, `GMAIL_*` or `RESEND_API_KEY` + `EMAIL_FROM`, `CLOUDINARY_*`, `GEMINI_*`, `ADMIN_EMAILS` | same as on your computer |
| `GOOGLE_*`, `GITHUB_*` | see step 3 |

5. Click **Deploy**. The first build takes 1–2 minutes.

You don't know the URL before the first deploy? Deploy once, copy the URL from
the Vercel dashboard, set the two URL variables, then **Deployments → ⋯ → Redeploy**.
`NEXT_PUBLIC_*` values are baked in at build time, so a redeploy is required.

### 3. Point the login providers at your live site

- **Google:** in Google Cloud → Credentials → your OAuth client, add the
  redirect URI `https://YOUR-APP.vercel.app/api/auth/callback/google`.
  While the consent screen is in *Testing* mode, only the test users you added can log in.
- **GitHub:** create a **second** OAuth app (one callback URL per app) with
  homepage `https://YOUR-APP.vercel.app` and callback
  `https://YOUR-APP.vercel.app/api/auth/callback/github`. Put its keys in Vercel.
- **MongoDB Atlas:** Network Access must include `0.0.0.0/0` (Vercel's IPs change).

### 4. Check it

1. Open your site → **Create portfolio** with the email in `ADMIN_EMAILS`, then
   follow [Make yourself an admin](#make-yourself-an-admin).
2. Open `/admin`: every **required** service in the **Services** card should show
   a green tick.
3. Fill in the editor, **Publish**, and open `/u/your-name` in a private window.
4. Paste your link into https://www.opengraph.xyz to see the share card, and
   check `https://YOUR-APP.vercel.app/sitemap.xml`.

Every `git push` to `main` deploys a new version automatically.

**Preview deployments** (other branches) get a different URL, so login there
does not work. Test on `main` or locally.

### Free plan limits to know

| Service | What matters for a demo |
|---------|-------------------------|
| Vercel Hobby | Personal, non-commercial projects; plenty for a university project |
| MongoDB Atlas M0 | 512 MB storage; old analytics delete themselves after a year |
| Gmail | A few hundred emails a day; the sender is the Gmail address |
| Resend free | Without your own domain, emails only reach **your own** Resend address |
| Cloudinary free | Generous monthly credits; images are shrunk to 1600 px on upload |
| Gemini free tier | Rate-limited; our own 20-per-day limit keeps usage low |

## Troubleshooting

| Problem | Cause and fix |
|---------|---------------|
| Every page shows "This page could not load" | MongoDB not reachable: check `MONGODB_URI` and Atlas **Network Access** (`0.0.0.0/0`). |
| Login does nothing / "Invalid origin" | `BETTER_AUTH_URL` or `NEXT_PUBLIC_APP_URL` does not match the address in the browser. Fix and redeploy. |
| Server log says "You are using the default secret" | `BETTER_AUTH_SECRET` is missing in Vercel. |
| Google: `redirect_uri_mismatch` | Add the exact `/api/auth/callback/google` URL for that domain in Google Cloud. |
| GitHub login goes to localhost | You are using the local OAuth app's keys on Vercel; create the second app. |
| Verification email never arrives | Check the spam folder and the server log (`[email] … error`). Gmail: use an app password, not your normal one. Resend without a domain only sends to your own Resend email. With no email service, the link is printed in the terminal. |
| "Image upload is not set up yet" | Add the three `CLOUDINARY_*` variables. |
| AI says "busy" | Gemini free quota reached or the model was renamed; set `GEMINI_MODEL` to a current model name. |
| Analytics stays at 0 | Your own visits are not counted. Visit in a private window, and make sure the portfolio is published and not private. |
| Changed `.env.local` but nothing happened | Restart `npm run dev` (env files are read at start). |

## Scripts

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run lint` | Check the code with ESLint |

## Database questions and answers (for the viva)

This project is also our **Database Management** course project. Below are the basic questions a teacher is likely to ask,
**in the viva and while we show the project**, with **short answers** that use **our own database** as the example. The collection names, fields and indexes were checked
against the running database. Every question also has a Bangla version (**বাংলায়**) under the English answer. A printable copy is in `docs/portfolio-builder-database-qa.pdf`.

- **A. Basics** (Q1–Q7)
- **B. Our database design** (Q8–Q13)
- **C. Indexes** (Q14–Q18)
- **D. Queries** (Q19–Q25)
- **E. Integrity and many users at once** (Q26–Q31)
- **F. Security and running the database** (Q32–Q38)
- **G. Basic theory in one line each**
- **H. Try it yourself in `mongosh`**
- **I. While you show the project** (Q39–Q51): the questions that come up screen by screen

### A. Basics

#### Q1. What is a database, and what is a DBMS?

A **database** is an organised collection of data. A **DBMS** (Database Management System) is the software that stores it, answers queries, controls access and keeps the data correct when many people use it.

**In our project:** the DBMS is **MongoDB**, with 13 collections, hosted on MongoDB Atlas.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Database কী, আর DBMS কী?

**উত্তর:** **Database** হলো গুছিয়ে রাখা data-র সংগ্রহ। **DBMS** হলো সেই software, যে data রাখে, query-র উত্তর দেয়, access নিয়ন্ত্রণ করে এবং অনেকে একসাথে ব্যবহার করলেও data ঠিক রাখে।

**আমাদের project-এ:** DBMS হলো **MongoDB**, ১৩টি collection, MongoDB Atlas-এ hosted।

</details>

#### Q2. Why use a DBMS and not plain files?

It gives less duplicate data, safe use by many users at once, rules (required, unique), fast search (indexes), security and backup.

**In our project:** with JSON files, two people saving at once could break the file, and nothing could guarantee a unique username. A **unique index** does.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** সাধারণ file-এ না রেখে DBMS ব্যবহার করি কেন?

**উত্তর:** কম duplicate data, একসাথে অনেক user-এর নিরাপদ ব্যবহার, নিয়ম (required, unique), দ্রুত search (index), নিরাপত্তা ও backup।

**আমাদের project-এ:** JSON file হলে একসাথে দুজন save করলে file নষ্ট হতে পারত, আর username unique তা নিশ্চিত করা যেত না। **Unique index** সেটা নিশ্চিত করে।

</details>

#### Q3. Which database does this project use, and why MongoDB?

**MongoDB**, a **NoSQL document database**, on **Atlas**, used through **Mongoose**. Why:

- A portfolio is one nested object, so it fits **one document**, almost like the JSON the editor uses.
- **Flexible schema:** new fields (`language`, `isPrivate`) needed no migration.
- **Free** (Atlas M0), with the features we use: TTL indexes, aggregation, upsert.

**Why not MySQL?** One portfolio would need about 7 tables and JOINs on every page. We would choose a relational database for strongly connected data, such as banking. **Trade-off:** MongoDB does not enforce foreign keys, so we keep links correct in code (Q10, Q30).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** এই project-এ কোন database ব্যবহার করেছেন, আর MongoDB কেন?

**উত্তর:** **MongoDB**, একটি **NoSQL document database**, **Atlas**-এ, **Mongoose** দিয়ে। কারণ:

- একটি portfolio একটি nested object, তাই এটি **একটি document**-এ মানায়, editor-এর JSON-এর প্রায় মতোই।
- **Flexible schema:** নতুন field (`language`, `isPrivate`) যোগ করতে migration লাগেনি।
- **Free** (Atlas M0), আর আমাদের দরকারি feature আছে: TTL index, aggregation, upsert।

**MySQL কেন নয়?** একটি portfolio-র জন্য প্রায় ৭টি table ও প্রতি page-এ JOIN লাগত। ব্যাংকের মতো ঘনিষ্ঠভাবে যুক্ত data হলে আমরা relational বেছে নিতাম। **Trade-off:** MongoDB foreign key জোর করে মানায় না, তাই link ঠিক রাখা আমাদের code-এর কাজ (Q10, Q30)।

</details>

#### Q4. How do SQL terms compare with MongoDB terms?

| SQL | MongoDB | In our project |
|-----|---------|----------------|
| Table | Collection | `portfolios` |
| Row | Document | one person's portfolio |
| Column | Field | `username` |
| Primary key | `_id` | `portfolios._id` |
| Foreign key | A reference field (not enforced) | `portfolios.userId` |
| JOIN | Embedding, or `$lookup` | projects inside the portfolio |
| `GROUP BY` | Aggregation `$group` | analytics page |

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** SQL আর MongoDB-র terminology-তে পার্থক্য কী?

**উত্তর:** Table হলো **Collection**, Row হলো **Document**, Column হলো **Field**, Primary key হলো **`_id`**, Foreign key হলো **reference field** (জোর করে মানা হয় না), JOIN-এর জায়গায় **embedding** বা `$lookup`, আর `GROUP BY`-এর জায়গায় `$group`। আমাদের `portfolios` একটি collection, একজনের portfolio একটি document, `username` একটি field।

</details>

#### Q5. What are a document, a collection, BSON and `_id`?

- **Document:** one record, like a JSON object (up to 16 MB). **Collection:** a group of documents, like a table.
- **BSON:** the binary JSON format MongoDB stores; it adds types such as `Date` and `ObjectId`.
- **`_id`:** the primary key. MongoDB creates an **ObjectId** if we do not give one.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Document, collection, BSON আর `_id` কী?

**উত্তর:**

- **Document:** JSON object-এর মতো একটি record (সর্বোচ্চ ১৬ MB)। **Collection:** document-এর দল, table-এর মতো।
- **BSON:** MongoDB-র রাখা binary JSON format; এতে `Date`, `ObjectId`-এর মতো type আছে।
- **`_id`:** primary key। না দিলে MongoDB নিজে **ObjectId** বানায়।

</details>

#### Q6. What are Mongoose, an ODM, a schema and a model?

**Mongoose** is an **ODM** (like an ORM for SQL): it lets us use MongoDB with JavaScript objects. A **schema** lists the fields and rules (`required`, `enum`, `default`, `unique`). A **model** is built from it and reads and writes the collection (`Portfolio` works on `portfolios`). MongoDB itself has no fixed schema, so these rules live in our app.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Mongoose, ODM, schema আর model কী?

**উত্তর:** **Mongoose** একটি **ODM** (SQL-এর ORM-এর মতো): JavaScript object দিয়ে MongoDB ব্যবহার করতে দেয়। **Schema** field ও নিয়ম ঠিক করে (`required`, `enum`, `default`, `unique`)। **Model** schema থেকে তৈরি হয় এবং collection পড়ে-লেখে (`Portfolio` কাজ করে `portfolios`-এ)। MongoDB নিজে fixed schema মানে না, তাই এই নিয়ম আমাদের app-এ।

</details>

#### Q7. What are MongoDB Atlas and the M0 cluster?

**Atlas** is MongoDB's cloud service. **M0** is its free tier: **512 MB**, no credit card. A cluster is a **replica set** (data on three servers). We connect with `MONGODB_URI`, and Atlas only accepts computers listed under **Network Access**.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** MongoDB Atlas আর M0 cluster কী?

**উত্তর:** **Atlas** MongoDB-র cloud service। **M0** হলো free tier: **৫১২ MB**, credit card লাগে না। Cluster একটি **replica set** (data তিনটি server-এ)। আমরা `MONGODB_URI` দিয়ে connect করি, আর Atlas শুধু **Network Access**-এ দেওয়া computer-কে ঢুকতে দেয়।

</details>

### B. Our database design

#### Q8. Which collections are in the database?

**13 collections.** Five belong to the login library (Better Auth): `user`, `session`, `account`, `verification` and `rateLimit`. Eight are ours:

| Collection | One document is |
|------------|-----------------|
| `portfolios` | a person's whole portfolio |
| `posts` | a blog post |
| `messages` | a contact-form message |
| `testimonials` | a testimonial from a visitor |
| `analyticsevents` | one page view or project click |
| `aiusages` | a user's AI requests for one day |
| `ratelimits` | a request counter for one time window |
| `teamprofiles` | one "Meet Group A" card |

Note: `rateLimit` (login library) and `ratelimits` (ours) are two different collections.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Database-এ কোন কোন collection আছে?

**উত্তর:** মোট **১৩টি**। পাঁচটি login library-র (Better Auth): `user`, `session`, `account`, `verification`, `rateLimit`। আটটি আমাদের:

- `portfolios`: একজনের পুরো portfolio
- `posts`: blog post
- `messages`: contact form-এর message
- `testimonials`: visitor-এর testimonial
- `analyticsevents`: একটি view বা click
- `aiusages`: একদিনে user-এর AI request
- `ratelimits`: এক time window-র request counter
- `teamprofiles`: "Meet Group A"-র card

লক্ষ্য করুন: `rateLimit` (login library-র) আর `ratelimits` (আমাদের) দুটি আলাদা collection।

</details>

#### Q9. What does the ER diagram look like?

Every collection is linked to the **user** through the `userId` field:

```mermaid
erDiagram
    USER ||--o| PORTFOLIO : "owns"
    USER ||--o{ POST : "writes"
    USER ||--o{ MESSAGE : "receives"
    USER ||--o{ TESTIMONIAL : "receives"
    USER ||--o{ ANALYTICS_EVENT : "gets views and clicks"
    USER ||--o{ AI_USAGE : "one row per day"
    USER ||--o{ SESSION : "logs in with"
    USER ||--o{ ACCOUNT : "login methods"

    USER {
        ObjectId _id PK
        string email UK
        string role
        boolean banned
    }
    PORTFOLIO {
        ObjectId _id PK
        string userId FK, UK
        string username UK
        string status
        array projects
    }
    POST {
        ObjectId _id PK
        string userId FK
        string slug "unique with userId"
    }
    MESSAGE {
        ObjectId _id PK
        string userId FK
        boolean read
    }
    TESTIMONIAL {
        ObjectId _id PK
        string userId FK
        string status
    }
    ANALYTICS_EVENT {
        ObjectId _id PK
        string userId FK
        string type
        date createdAt "TTL 1 year"
    }
    AI_USAGE {
        ObjectId _id PK
        string userId FK
        string day "unique with userId"
        number count
    }
    TEAM_PROFILE {
        ObjectId _id PK
        string member UK
    }
    RATE_LIMIT {
        string _id PK "key:windowStart"
        number count
        date expiresAt "TTL"
    }
```

- **User - Portfolio: one to one** (unique index on `portfolios.userId`).
- **User - Posts, Messages, Testimonials, Analytics events: one to many.**
- **User - AI usage:** one row per user per day (unique index on `userId + day`).
- **User - Session and Account: one to many.** `TeamProfile` and `RateLimit` stand alone.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** ER diagram দেখতে কেমন?

**উত্তর:** সব collection `userId` দিয়ে **user**-এর সাথে যুক্ত।

- **User - Portfolio: one to one** (`portfolios.userId`-এ unique index)।
- **User - Posts, Messages, Testimonials, Analytics events: one to many।**
- **User - AI usage:** প্রতি user-এর প্রতিদিন একটি row (`userId + day`-এ unique index)।
- **User - Session ও Account: one to many।** `TeamProfile` ও `RateLimit` আলাদা, কারো সাথে যুক্ত নয়।

</details>

#### Q10. What are the primary keys and foreign keys here?

- **Primary key:** `_id` in every collection. In `ratelimits` we set `_id` to `"<key>:<window start>"`, so there can only be one counter per key and time window.
- **Foreign key:** `userId` holds the user's `_id`, but MongoDB does **not** check it. We keep it correct in our code (Q30, Q31).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** এখানে primary key ও foreign key কোনগুলো?

**উত্তর:**

- **Primary key:** প্রতি collection-এর `_id`। `ratelimits`-এ আমরা `_id` দিই `"<key>:<window start>"`, তাই একই key ও time window-র জন্য একটিই counter হতে পারে।
- **Foreign key:** `userId`-তে user-এর `_id` থাকে, কিন্তু MongoDB এটা **যাচাই করে না**। ঠিক রাখা আমাদের code-এর কাজ (Q30, Q31)।

</details>

#### Q11. What are embedding and referencing? Where did we use each?

**Embedding** puts data **inside** the same document; **referencing** puts it in **another collection** with an id.

- **Embedded** in `portfolios`: `skills`, `projects`, `experience`, `education`, `certificates`. They are read together, stay small, and save in one atomic update, with no JOIN.
- **Separate collections:** `posts`, `messages`, `testimonials`, `analyticsevents`. They grow without limit, visitors write them, and they are used on their own.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Embedding আর referencing কী? কোথায় কোনটা ব্যবহার করেছেন?

**উত্তর:** **Embedding** মানে data **একই document-এর ভিতরে** রাখা; **referencing** মানে **আলাদা collection-এ** রেখে id রাখা।

- **Embedded** (`portfolios`-এর ভিতরে): `skills`, `projects`, `experience`, `education`, `certificates`। এগুলো একসাথে পড়া হয়, ছোট থাকে, একটি atomic update-এ save হয়, JOIN লাগে না।
- **আলাদা collection:** `posts`, `messages`, `testimonials`, `analyticsevents`। এগুলো সীমাহীন বাড়ে, visitor লেখে, আর আলাদাভাবে ব্যবহার হয়।

</details>

#### Q12. What is normalization, and did we normalize?

**Normalization** stores each fact once: 1NF (simple values), 2NF (depends on the whole key), 3NF (no dependence between non-key columns). **Denormalization** repeats or embeds data for faster reads.

**In our project:** the portfolio is denormalized on purpose (lists embedded). Account data (name, email, password) is stored once, in `user` and `account`; other collections only keep `userId`.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Normalization কী? আপনারা কি normalize করেছেন?

**উত্তর:** **Normalization** মানে প্রতিটি তথ্য **একবার** রাখা: 1NF (সরল value), 2NF (পুরো key-র উপর নির্ভর), 3NF (non-key column-দের মধ্যে নির্ভরতা নেই)। **Denormalization** মানে read দ্রুত করতে data repeat বা embed করা।

**আমাদের project-এ:** portfolio ইচ্ছা করেই denormalized (list embedded)। Account-এর data (নাম, email, password) শুধু `user` ও `account`-এ একবার থাকে; অন্য collection শুধু `userId` রাখে।

</details>

#### Q13. How is data checked before it is saved?

In **three layers:** **Zod** checks every form on the server; the **Mongoose schema** applies `required`, `enum`, `default`, `lowercase` and `trim`; **unique indexes** are the last guard, even for two requests at the same moment.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Save করার আগে data কীভাবে যাচাই হয়?

**উত্তর:** **তিন স্তরে:** **Zod** server-এ প্রতিটি form যাচাই করে; **Mongoose schema** `required`, `enum`, `default`, `lowercase`, `trim` প্রয়োগ করে; **unique index** শেষ পাহারাদার, এমনকি একই মুহূর্তের দুটি request-এও।

</details>

### C. Indexes

#### Q14. What is an index, and why do we need it?

A sorted structure (B-tree), like the index of a book. MongoDB jumps straight to a document instead of reading every one. **Cost:** extra memory and slightly slower writes, so we index only the queries we really run.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Index কী এবং কেন দরকার?

**উত্তর:** বইয়ের সূচিপত্রের মতো একটি sorted কাঠামো (B-tree)। MongoDB প্রতিটি document না পড়ে সরাসরি document-এ চলে যায়। **খরচ:** বাড়তি memory ও write একটু ধীর, তাই শুধু যে query সত্যিই চলে তার জন্য index দিই।

</details>

#### Q15. Which indexes does our database have?

Besides the automatic `_id` index (checked in the running database):

| Collection | Index | Purpose |
|------------|-------|---------|
| `portfolios` | `userId` (unique), `username` (unique) | one portfolio per user; unique URL; fast `/u/<username>` |
| `posts` | `userId + slug` (unique) | no repeated slug for one user |
| `messages`, `testimonials` | `userId` | the owner's lists |
| `analyticsevents` | `userId + createdAt`; `createdAt` (TTL, 1 year) | recent events; old events delete themselves |
| `aiusages` | `userId + day` (unique); `createdAt` (TTL, 7 days) | one row per user per day |
| `ratelimits` | `expiresAt` (TTL, 0 seconds) | counters delete themselves |
| `teamprofiles` | `member` (unique) | one card per member |
| Better Auth | `user.email` (unique), `session.token` (unique), and others | login lookups |

Mongoose creates our indexes when the app connects.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** আমাদের database-এ কোন কোন index আছে?

**উত্তর:** `_id` ছাড়াও (চালু database থেকে যাচাই করা):

- `portfolios`: `userId` (unique), `username` (unique)
- `posts`: `userId + slug` (unique)
- `messages`, `testimonials`: `userId`
- `analyticsevents`: `userId + createdAt`; `createdAt` (TTL, ১ বছর)
- `aiusages`: `userId + day` (unique); `createdAt` (TTL, ৭ দিন)
- `ratelimits`: `expiresAt` (TTL, ০ সেকেন্ড)
- `teamprofiles`: `member` (unique)
- Better Auth: `user.email` (unique), `session.token` (unique) ইত্যাদি

App connect হলে Mongoose আমাদের index নিজে বানায়।

</details>

#### Q16. What is a unique index, and where do we rely on it?

A **unique index** refuses a second document with the same value. It is stronger than "check, then save", because two requests can pass the check together but only one can pass the index.

**In our project:** `username`, `portfolios.userId`, `posts.userId + slug`, `aiusages.userId + day`. A rejected insert gives **error 11000**, which we turn into a friendly message (Q29).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Unique index কী, আর কোথায় এর উপর নির্ভর করি?

**উত্তর:** **Unique index** একই value দিয়ে দ্বিতীয় document রাখতে দেয় না। এটা "আগে check, পরে save"-এর চেয়ে শক্তিশালী, কারণ দুটি request একসাথে check পার হতে পারে, কিন্তু index পার হতে পারে একটিই।

**আমাদের project-এ:** `username`, `portfolios.userId`, `posts.userId + slug`, `aiusages.userId + day`। Insert আটকালে **error 11000** আসে, আর আমরা সেটাকে সহজ message বানাই (Q29)।

</details>

#### Q17. What is a compound index, and why does the order matter?

An index on several fields in a fixed order. Ours on `analyticsevents` is `(userId, createdAt descending)`: it matches `userId` exactly, then reads the date range in order. It also helps queries on `userId` alone, but not on `createdAt` alone.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Compound index কী, আর order কেন গুরুত্বপূর্ণ?

**উত্তর:** নির্দিষ্ট ক্রমে একাধিক field-এর উপর index। `analyticsevents`-এ আমাদেরটা `(userId, createdAt descending)`: আগে `userId` হুবহু মেলে, তারপর তারিখের range order-এ পড়ে। এটা শুধু `userId`-র query-তেও কাজ করে, কিন্তু শুধু `createdAt`-এর query-তে করে না।

</details>

#### Q18. What is a TTL index?

An index on a date field that makes MongoDB **delete documents automatically** after a time (checked about once a minute).

**In our project:** events after 1 year, AI-usage rows after 7 days, rate-limit counters at `expiresAt`. It keeps the free 512 MB small and personal data short-lived. Our code never depends on the exact timing.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** TTL index কী?

**উত্তর:** date field-এর উপর index, যা নির্দিষ্ট সময় পরে MongoDB-কে document **নিজে মুছে ফেলতে** বলে (প্রায় প্রতি মিনিটে একবার দেখা হয়)।

**আমাদের project-এ:** event ১ বছর পরে, AI-usage row ৭ দিন পরে, rate-limit counter `expiresAt`-এ। এতে free ৫১২ MB ছোট থাকে, ব্যক্তিগত data বেশিদিন থাকে না। Code ঠিক সময়ের উপর নির্ভর করে না।

</details>

### D. Queries

#### Q19. What are CRUD operations? Show examples from the project.

| Operation | SQL | Our code (Mongoose) |
|-----------|-----|---------------------|
| Create | `INSERT` | `Message.create({ userId, name, email, message })` |
| Read | `SELECT` | `Portfolio.findOne({ username })` |
| Update | `UPDATE` | `Portfolio.updateOne({ userId }, { $set: { status } })` |
| Delete | `DELETE` | `Message.deleteOne({ _id: id, userId })` |

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** CRUD operation কী? Project থেকে উদাহরণ দিন।

**উত্তর:** **CRUD** = Create, Read, Update, Delete:

- **Create:** `Message.create({ userId, name, email, message })` (SQL: `INSERT`)
- **Read:** `Portfolio.findOne({ username })` (SQL: `SELECT`)
- **Update:** `Portfolio.updateOne({ userId }, { $set: { status } })` (SQL: `UPDATE`)
- **Delete:** `Message.deleteOne({ _id: id, userId })` (SQL: `DELETE`)

</details>

#### Q20. How do real queries of our app look in SQL and in MongoDB?

| What the app does | SQL | MongoDB (Mongoose) |
|-------------------|-----|--------------------|
| Unread badge | `SELECT COUNT(*) … WHERE user_id = ? AND read = false` | `Message.countDocuments({ userId, read: false })` |
| Home page cards | `… WHERE status = 'published' AND user_id NOT IN (…) ORDER BY updated_at DESC LIMIT 9` | `Portfolio.find({ status: "published", userId: { $nin: bannedIds } }).sort({ updatedAt: -1 }).limit(9)` |
| Admin search, page 2 | `… WHERE name LIKE … OR email LIKE … LIMIT 25 OFFSET 25` | `{ $or: [{ name: { $regex } }, { email: { $regex } }] }` + `.skip(25).limit(25)` |
| Is a username taken? | `SELECT 1 … WHERE username = ? AND user_id <> ?` | `Portfolio.exists({ username, userId: { $ne: user.id } })` |

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** আমাদের app-এর আসল query SQL ও MongoDB-তে কেমন?

**উত্তর:**

- **Unread badge:** `SELECT COUNT(*) … WHERE user_id = ? AND read = false` হলো `Message.countDocuments({ userId, read: false })`।
- **Home page-এর card:** `ORDER BY updated_at DESC LIMIT 9` হলো `Portfolio.find({ status: "published", … }).sort({ updatedAt: -1 }).limit(9)`।
- **Admin search:** `LIKE … OR … LIMIT 25 OFFSET 25` হলো `$or` + `$regex` + `.skip(25).limit(25)`।
- **Username নেওয়া কি না:** `Portfolio.exists({ username, userId: { $ne: user.id } })`।

</details>

#### Q21. Which query operators do we use?

| Operator | Meaning |
|----------|---------|
| `$set` | change only these fields |
| `$inc` | add to a number, atomically (AI limit, rate limit) |
| `$setOnInsert` | set a field only when the update creates the document |
| `$gte`, `$gt`, `$lt` | greater or equal, greater, less |
| `$ne`, `$nin`, `$exists` | not equal, not in a list (banned users), field exists |
| `$or`, `$regex` | any condition matches; pattern match like `LIKE` (admin search) |

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** কোন কোন query operator ব্যবহার করেছেন?

**উত্তর:** `$set` (শুধু এই field বদলাও), `$inc` (atomically যোগ করো), `$setOnInsert` (নতুন document তৈরির সময়ই শুধু বসাও), `$gte`/`$gt`/`$lt` (তুলনা), `$ne`/`$nin`/`$exists` (সমান নয় / তালিকায় নেই / field আছে), `$or` (যেকোনো শর্ত), `$regex` (`LIKE`-এর মতো, admin search-এ)।

</details>

#### Q22. What are projection, sorting, pagination and `.lean()`?

- **Projection:** return only some fields: `.select({ userId: 1 })`.
- **Sorting:** `.sort({ createdAt: -1 })` gives newest first.
- **Pagination:** `.skip((page - 1) * 25).limit(25)` (admin list); other lists use `.limit()`.
- `.lean()` returns plain JavaScript objects: faster and lighter when we do not need `.save()`.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Projection, sorting, pagination ও `.lean()` কী?

**উত্তর:**

- **Projection:** শুধু কিছু field ফেরত: `.select({ userId: 1 })`।
- **Sorting:** `.sort({ createdAt: -1 })` মানে নতুন আগে।
- **Pagination:** `.skip((page - 1) * 25).limit(25)` (admin list); অন্য list `.limit()` দিয়ে সীমিত।
- **`.lean()`:** সাধারণ JavaScript object ফেরত দেয়, `.save()` না লাগলে দ্রুত ও হালকা।

</details>

#### Q23. What is an aggregation pipeline? How does the analytics page use it?

A list of steps run **inside the database**; each step works on the result of the one before. Our "top referrers" query:

```js
AnalyticsEvent.aggregate([
  { $match: { userId, type: "view", createdAt: { $gte: since } } },  // WHERE
  { $group: { _id: "$referrer", count: { $sum: 1 } } },              // GROUP BY referrer, COUNT(*)
  { $sort: { count: -1 } },                                          // ORDER BY count DESC
  { $limit: 6 },                                                     // LIMIT 6
])
```

The database counts, so only a few result rows reach the server, not thousands of events. Days are grouped in **Bangladesh time** (`Asia/Dhaka`).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Aggregation pipeline কী? Analytics page এটি কীভাবে ব্যবহার করে?

**উত্তর:** কয়েকটি ধাপের তালিকা, যা **database-এর ভিতরেই** চলে; প্রতিটি ধাপ আগের ধাপের ফলাফল নেয়। আমাদের "top referrer" query: `$match` (`WHERE`) → `$group` (`GROUP BY referrer`, `COUNT(*)`) → `$sort` (`ORDER BY count DESC`) → `$limit: 6`।

Database নিজে গুনে দেয়, তাই হাজার event নয়, শুধু কয়েকটি result row server-এ আসে। দিন **বাংলাদেশ সময়ে** (`Asia/Dhaka`) group হয়।

</details>

#### Q24. How do we join data in MongoDB?

`$lookup` is MongoDB's JOIN, but we **avoid joins on purpose** by embedding (Q11). Where two collections are needed we use two simple queries: the home page reads the banned user ids from `user`, then asks `portfolios` for published ones whose `userId` is **not in** that list (`$nin`).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** MongoDB-তে join কীভাবে করেন?

**উত্তর:** `$lookup` MongoDB-র JOIN, কিন্তু আমরা embedding দিয়ে **ইচ্ছা করেই join এড়াই** (Q11)। দুটি collection লাগলে দুটি সহজ query চালাই: home page আগে `user` থেকে banned id পড়ে, তারপর `portfolios`-এ এমন published portfolio চায় যার `userId` সেই তালিকায় **নেই** (`$nin`)।

</details>

#### Q25. What is an upsert?

**Update if the document exists, insert if not**, in one atomic step: `updateOne(filter, update, { upsert: true })`. We use it for the AI daily limit, the rate limiter and the team photo. Without it, two requests could both read first and create duplicates.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Upsert কী?

**উত্তর:** **থাকলে update, না থাকলে insert**, এক atomic ধাপে: `updateOne(filter, update, { upsert: true })`। আমরা এটি AI daily limit, rate limiter ও team photo-তে ব্যবহার করি। না হলে দুটি request আগে read করে duplicate বানাতে পারত।

</details>

### E. Integrity and many users at once

#### Q26. What are the ACID properties? Does MongoDB support transactions?

**Atomicity** (all or nothing), **Consistency** (rules always hold), **Isolation** (simultaneous transactions do not interfere), **Durability** (saved data survives a crash).

Every operation on **one document** is atomic in MongoDB. Multi-document transactions exist, but we do not need them: each of our actions changes **one document**, so a portfolio is never half-saved.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** ACID property কী? MongoDB কি transaction সমর্থন করে?

**উত্তর:** **Atomicity** (পুরোটা হয় বা কিছুই না), **Consistency** (নিয়ম সবসময় মানা হয়), **Isolation** (একসাথে চলা transaction একে অপরকে নষ্ট করে না), **Durability** (save হলে crash-এও থাকে)।

MongoDB-তে **একটি document**-এর প্রতিটি operation atomic। Multi-document transaction আছে, কিন্তু আমাদের লাগে না: প্রতিটি action **একটি document** বদলায়, তাই portfolio কখনো অর্ধেক save হয় না।

</details>

#### Q27. What is a race condition? How do we stop users going over the daily AI limit?

A **race condition** is two requests reading and writing the same data at the same moment. The wrong way: read the count (19), check, write 20. Fifty fast clicks all read 19. **Our way** is one atomic update that checks and adds together:

```js
const filter = { userId, day: today, count: { $lt: 20 } };
await AiUsage.updateOne(filter, { $inc: { count: 1 } }, { upsert: true });
```

No row today: the upsert creates it. Count already 20: the filter fails, the upsert tries to insert a second row, and the unique index `(userId, day)` rejects it (error 11000), which means "limit reached".

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Race condition কী? দৈনিক AI limit পার হওয়া কীভাবে আটকান?

**উত্তর:** **Race condition** হলো দুটি request একই মুহূর্তে একই data পড়া ও লেখা। **ভুল** উপায়: count পড়া (১৯), check করা, ২০ লেখা; পঞ্চাশটি দ্রুত click সবাই ১৯ পড়ে। **আমাদের উপায়:** check ও যোগ **একটি atomic update**-এ:

```js
const filter = { userId, day: today, count: { $lt: 20 } };
await AiUsage.updateOne(filter, { $inc: { count: 1 } }, { upsert: true });
```

আজকের row না থাকলে upsert বানায়। Count ২০ হলে filter মেলে না, upsert দ্বিতীয় row বানাতে চায়, আর unique index `(userId, day)` সেটা error 11000 দিয়ে ফিরিয়ে দেয়: মানে "limit শেষ"।

</details>

#### Q28. How does the rate limiter work, and why is it stored in the database?

Time is cut into **fixed windows**. Each key and window has **one document** (`_id = key:windowStart`), updated by one atomic `findOneAndUpdate` (`$inc`, upsert). Over the limit means the request is refused, and a TTL index removes old counters.

It lives in MongoDB because Vercel runs many servers, so a counter in memory would not be shared. The visitor is stored only as an **IP hash**.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Rate limiter কীভাবে কাজ করে, আর database-এ কেন রাখা হয়?

**উত্তর:** সময় **fixed window**-এ ভাগ করা। প্রতিটি key ও window-র জন্য **একটি document** (`_id = key:windowStart`), যা একটি atomic `findOneAndUpdate` (`$inc`, upsert) দিয়ে বাড়ে। Limit ছাড়ালে request ফেরত যায়, আর TTL index পুরোনো counter মোছে।

Database-এ রাখার কারণ: Vercel-এ অনেক server চলে, তাই memory-র counter share হতো না। Visitor শুধু **IP-র hash** হিসেবে থাকে।

</details>

#### Q29. What is "duplicate key error 11000" and how do we handle it?

It means a unique index rejected the write. **Changing a username:** we check first for a friendly message and also catch 11000, because someone may take the name in between: the index is the real guard. **Creating a portfolio:** if two tabs insert at once, the second gets 11000 and we load the first one.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "duplicate key error 11000" কী, আর কীভাবে সামলান?

**উত্তর:** মানে একটি unique index write ফিরিয়ে দিয়েছে। **Username বদলানো:** আগে check করে সুন্দর message দিই, **এবং** 11000-ও ধরি, কারণ মাঝের মুহূর্তে কেউ নামটি নিয়ে নিতে পারে: **আসল পাহারাদার index**। **Portfolio তৈরি:** দুটি tab একসাথে insert করলে দ্বিতীয়টি 11000 পায়, তখন প্রথমটি load করি।

</details>

#### Q30. How do we keep data correct without foreign keys?

- **Every write is limited to the owner:** `Message.deleteOne({ _id: id, userId: user.id })`.
- **Cascade delete in code:** `deleteUserData` removes a user's data (Q31).
- **Ids are checked** (`isValidObjectId`), and a project click is saved only if the project exists.

**Honest limit:** these rules live in our code, not in the database. A relational database would enforce foreign keys itself.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Foreign key ছাড়া data ঠিক রাখেন কীভাবে?

**উত্তর:**

- **প্রতিটি write মালিকে সীমাবদ্ধ:** `Message.deleteOne({ _id: id, userId: user.id })`।
- **Code-এ cascade delete:** `deleteUserData` user-এর data মোছে (Q31)।
- **Id যাচাই** (`isValidObjectId`), আর project click শুধু project থাকলেই save হয়।

**সৎ সীমাবদ্ধতা:** এই নিয়ম database-এ নয়, আমাদের code-এ। Relational database নিজেই foreign key মানাত।

</details>

#### Q31. What happens when a user deletes their account?

The login library calls our hook; `deleteUserData` runs six `deleteMany({ userId })` calls (portfolio, messages, testimonials, posts, analytics, AI usage) and deletes the images; then the library removes `user`, `session` and `account`.

**Honest limit:** this is **not one transaction**. If the server stopped halfway, some rows could stay; running it again is safe.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** User account মুছলে কী হয়?

**উত্তর:** Login library আমাদের hook চালায়; `deleteUserData` ছয়টি `deleteMany({ userId })` চালায় (portfolio, message, testimonial, post, analytics, AI usage) ও image মোছে; তারপর library `user`, `session` ও `account` মোছে।

**সৎ সীমাবদ্ধতা:** এটি **একটি transaction নয়**। Server মাঝপথে থামলে কিছু row থেকে যেতে পারে; আবার চালালে সমস্যা নেই।

</details>

### F. Security and running the database

#### Q32. How are passwords and sessions stored?

- A password is **never stored as text.** Better Auth hashes it with **scrypt** and keeps the hash in `account.password`.
- A **session** is a random token in an **httpOnly cookie**, with a `session` document (`token`, `expiresAt`). Deleting that document logs the browser out.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Password ও session কীভাবে রাখা হয়?

**উত্তর:**

- Password **কখনো text হিসেবে নয়।** Better Auth **scrypt** দিয়ে hash করে `account.password`-এ রাখে।
- **Session** হলো **httpOnly cookie**-তে রাখা random token, আর database-এ একটি `session` document (`token`, `expiresAt`)। সেই document মুছলে browser logout হয়।

</details>

#### Q33. What is NoSQL injection and how do we prevent it?

An attacker sends an **object** instead of text, such as `{ "$ne": null }`, so a query matches every user. We prevent it with **Zod** (fields must be plain strings), **Mongoose** type casting, and **escaping** the admin search text before `$regex`.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** NoSQL injection কী, আর কীভাবে ঠেকান?

**উত্তর:** Attacker text-এর বদলে **object** পাঠায়, যেমন `{ "$ne": null }`, ফলে query সব user-কে মেলায়। আমরা ঠেকাই **Zod** (field অবশ্যই সাধারণ string), **Mongoose**-এর type casting, আর `$regex`-এর আগে admin search-এর লেখা **escape** করে।

</details>

#### Q34. How does the app connect to the database (connection pooling)?

Opening a connection is slow and Atlas M0 allows only about 500, so we keep a small **pool** (`maxPoolSize: 10`) and reuse it. In development it is stored on `globalThis`, because Next.js reloads files on every save (`src/lib/db.ts`).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** App database-এর সাথে কীভাবে connect হয় (connection pooling)?

**উত্তর:** Connection খোলা ধীর, আর Atlas M0 প্রায় ৫০০টির বেশি দেয় না, তাই একটি ছোট **pool** (`maxPoolSize: 10`) রেখে আবার ব্যবহার করি। Development-এ Next.js প্রতিবার file reload করে, তাই connection `globalThis`-এ রাখা হয় (`src/lib/db.ts`)।

</details>

#### Q35. How is the data backed up?

**Honest answer:** the free M0 cluster has **no automatic cloud backup**, and a replica set does not protect against deleting data by mistake. We would export the data ourselves (Compass **Export**, `mongoexport` or `mongodump`) or use a paid cluster. Before the presentation, keep an export.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Data-র backup কীভাবে নেওয়া হয়?

**উত্তর:** **সৎ উত্তর:** free M0-তে **automatic cloud backup নেই**, আর replica set ভুল করে data মোছা থেকে বাঁচায় না। আমরা নিজে export করতাম (Compass **Export**, `mongoexport` বা `mongodump`) অথবা paid cluster নিতাম। Presentation-এর আগে একটি export রেখে দিন।

</details>

#### Q36. What are replication and sharding?

- **Replication:** copies of the data on several servers (a replica set), for **availability**. Atlas does it for us.
- **Sharding:** splitting a huge collection across servers. We do **not** need it: our data is far below 512 MB.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Replication ও sharding কী?

**উত্তর:**

- **Replication:** data-র copy কয়েকটি server-এ (replica set), **availability**-র জন্য। Atlas এটা করে দেয়।
- **Sharding:** বিশাল collection কয়েকটি server-এ ভাগ করা। আমাদের **লাগে না**: data ৫১২ MB-র অনেক নিচে।

</details>

#### Q37. How does the database design protect privacy?

- `analyticsevents` stores **no IP and no cookie**, only device type and referrer, and deletes rows after one year.
- The rate limiter stores only an **IP hash**.
- Draft, private and banned users' portfolios are left out of the public page, home cards and sitemap.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** Database design কীভাবে privacy রক্ষা করে?

**উত্তর:**

- `analyticsevents`-এ **IP বা cookie নেই**, শুধু device type ও referrer; এক বছর পর row মুছে যায়।
- Rate limiter শুধু **IP-র hash** রাখে।
- Draft, private ও banned user-দের portfolio public page, home card ও sitemap থেকে বাদ যায়।

</details>

#### Q38. What are the limits of our database design, and what would we improve?

- **No index on `portfolios.testimonialToken`:** the testimonial link scans the collection. One more index would fix it.
- **No compound index for the home-page query** (we keep its result for one minute).
- **Account deletion is not a transaction** (Q31), and the free plan has **no automatic backup** (Q35).
- **References are not enforced** by MongoDB (Q10).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** আমাদের database design-এর সীমাবদ্ধতা কী, আর কী উন্নত করতাম?

**উত্তর:**

- **`portfolios.testimonialToken`-এ index নেই:** testimonial link পুরো collection scan করে। আরেকটি index সমাধান।
- **Home page-এর query-র জন্য compound index নেই** (ফলাফল এক মিনিট ধরে রাখা হয়)।
- **Account delete transaction নয়** (Q31), আর free plan-এ **automatic backup নেই** (Q35)।
- **Reference MongoDB জোর করে মানায় না** (Q10)।

</details>

### G. Basic theory in one line each

| Term | One-line meaning | In our project |
|------|------------------|----------------|
| Data / information | raw facts / facts with meaning | one view event / "views this week" |
| Entity | a thing we store data about | Portfolio, Post, Message |
| Attribute | a property of an entity | `username`, `status` |
| Relationship | a link between entities | user owns portfolio |
| Cardinality | how many on each side (1:1, 1:N, M:N) | user to portfolio is 1:1, user to posts is 1:N |
| Primary key | uniquely identifies a record | `_id` |
| Foreign key | refers to a primary key elsewhere | `userId` |
| Candidate key | any column set that could be the primary key | `username` could identify a portfolio too |
| Composite key | a key made of several columns | `userId + slug`, `userId + day` |
| Index | a structure that makes search fast | Q14 |
| Schema | the structure and rules of the data | Mongoose schemas |
| Normalization | removing repeated data | Q12 |
| Transaction | steps that succeed or fail together | Q26 |
| ACID | Atomicity, Consistency, Isolation, Durability | Q26 |
| CRUD | Create, Read, Update, Delete | Q19 |
| Aggregation | calculating groups, counts and sums | analytics, Q23 |
| DDL | commands that define structure (`CREATE`, `ALTER`) | schemas and `createIndex` |
| DML | commands that change data (`INSERT`, `UPDATE`, `DELETE`) | `create`, `updateOne`, `deleteOne` |
| DQL | commands that read data (`SELECT`) | `find`, `aggregate` |
| NoSQL | databases that are not table-based | MongoDB (document type) |

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

| Term | বাংলায় মানে |
|------|--------------|
| Data / information | কাঁচা তথ্য / অর্থপূর্ণ তথ্য |
| Entity | যার সম্পর্কে data রাখি (Portfolio, Post, Message) |
| Attribute | entity-র বৈশিষ্ট্য (`username`, `status`) |
| Relationship | entity-দের মধ্যে সম্পর্ক |
| Cardinality | দুই পাশে কয়টি করে (1:1, 1:N, M:N) |
| Primary key | যা একটি record-কে অনন্যভাবে চেনায় (`_id`) |
| Foreign key | অন্য জায়গার primary key-কে নির্দেশ করে (`userId`) |
| Candidate key | যে column-সেট primary key হতে পারত (`username`) |
| Composite key | একাধিক column মিলিয়ে তৈরি key (`userId + slug`) |
| Index | search দ্রুত করার কাঠামো (Q14) |
| Schema | data-র কাঠামো ও নিয়ম |
| Normalization | repeated data সরানো (Q12) |
| Transaction | যে ধাপগুলো একসাথে সফল হয় বা একসাথে ব্যর্থ (Q26) |
| ACID | Atomicity, Consistency, Isolation, Durability |
| CRUD | Create, Read, Update, Delete |
| Aggregation | group, count, sum হিসাব করা (Q23) |
| DDL | কাঠামো তৈরির command (`CREATE`, `ALTER`) |
| DML | data বদলানোর command (`INSERT`, `UPDATE`, `DELETE`) |
| DQL | data পড়ার command (`SELECT`) |
| NoSQL | table-ভিত্তিক নয় এমন database (MongoDB হলো document type) |

</details>

### H. Try it yourself in `mongosh`

Open **MongoDB Compass** (a desktop app) or `mongosh` with your `MONGODB_URI` and try these during a demo:

```js
use portfolio-builder                       // or the database name in your MONGODB_URI
show collections                            // the 13 collections of Q8

db.portfolios.countDocuments({ status: "published" })
db.portfolios.findOne({ username: "rahmat-ali" }, { username: 1, template: 1, "profile.name": 1 })
db.portfolios.getIndexes()                  // the unique indexes of Q15

// "Is the index used?" Look for IXSCAN (index) and not COLLSCAN (full scan)
db.portfolios.find({ username: "rahmat-ali" }).explain("executionStats")

// The home-page query of Q20
db.portfolios.find({ status: "published", isPrivate: false }).sort({ updatedAt: -1 }).limit(9)

// Aggregation of Q23: views per device
db.analyticsevents.aggregate([
  { $match: { type: "view" } },
  { $group: { _id: "$device", views: { $sum: 1 } } },
  { $sort: { views: -1 } },
])

db.messages.countDocuments({ read: false })  // the unread badge
db.user.find({ banned: true })               // accounts an admin banned
db.ratelimits.find()                         // live counters (they delete themselves)
```

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

MongoDB Compass বা `mongosh` খুলে `MONGODB_URI` দিয়ে connect করুন এবং demo-র সময় উপরের command গুলো চালান। `explain`-এ `IXSCAN` মানে index ব্যবহার হয়েছে, `COLLSCAN` মানে পুরো collection পড়া হয়েছে।

</details>

### I. While you show the project (what mam may ask)

Each question below belongs to one **screen of the app**. First **say** the answer, then **show** it in the app and in MongoDB Compass (or `mongosh`, Part H). Tip: do the demo with a **test account**, not a real person's account, especially for "delete account".

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

নিচের প্রতিটি প্রশ্ন app-এর একটি **screen**-এর সাথে বাঁধা। আগে উত্তর **বলুন**, তারপর app-এ এবং Compass-এ (বা `mongosh`-এ, Part H) **দেখান**। পরামর্শ: demo **test account** দিয়ে করুন, আসল মানুষের account দিয়ে নয়, বিশেষ করে "delete account"-এর সময়।

</details>

#### Q39. "You sign up. What is saved in the database?"

**Answer:** Better Auth saves a `user` document (`emailVerified: false`), an `account` document with the **hashed** password, and a `verification` token for the email link. The `portfolios` document is created later, the first time the user opens the dashboard.

**Show it:** Compass, `user` and `account` (the password is a long hash, not text).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "আপনি sign up করলেন। Database-এ কী save হয়?"

**উত্তর:** Better Auth `user` document (`emailVerified: false`), `account` document (**hash করা** password) আর email link-এর জন্য `verification` token save করে। `portfolios` document পরে তৈরি হয়, user প্রথমবার dashboard খুললে।

**দেখান:** Compass-এ `user` ও `account` (password লম্বা hash, text নয়)।

</details>

#### Q40. "You log in. How does the next page know it is you?"

**Answer:** Login creates a `session` document (random `token`, `userId`, `expiresAt`) and puts the same token in an **httpOnly cookie**. Each request finds the session by its token (unique index). Logging out or a ban deletes it.

**Show it:** Compass, `session`. Log out, refresh, and the document is gone.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "আপনি login করলেন। পরের page কীভাবে জানে যে এটা আপনি?"

**উত্তর:** Login একটি `session` document বানায় (random `token`, `userId`, `expiresAt`) এবং একই token **httpOnly cookie**-তে রাখে। প্রতি request-এ token দিয়ে session খোঁজা হয় (unique index)। Logout বা ban হলে session মুছে যায়।

**দেখান:** Compass-এ `session`। Logout করে refresh করলে document নেই।

</details>

#### Q41. "You change your name and press Save. What exactly happens?"

**Answer:** **Zod** checks the fields, then **one** `updateOne({ userId }, { $set: … })` changes **one** document. It is atomic (never half-saved), and `userId` in the filter means a user can only change their own portfolio.

**Show it:** `db.portfolios.findOne({ username: "rahmat-ali" }, { "profile.name": 1, updatedAt: 1 })` before and after.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "আপনি নাম বদলে Save চাপলেন। ঠিক কী ঘটে?"

**উত্তর:** **Zod** field যাচাই করে, তারপর **একটি** `updateOne({ userId }, { $set: … })` **একটি** document বদলায়। এটি atomic (অর্ধেক save হয় না), আর filter-এ `userId` থাকায় user শুধু নিজের portfolio-ই বদলাতে পারে।

**দেখান:** Save-এর আগে ও পরে `db.portfolios.findOne({ username: "rahmat-ali" }, { "profile.name": 1, updatedAt: 1 })`।

</details>

#### Q42. "Why are projects and skills inside the portfolio and not in their own table?"

**Answer:** A portfolio is read as a whole and a person has few projects, so embedding gives **one read, no JOIN and one atomic save**. Data that grows or is written by visitors has its own collection (Q11).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "Project ও skill portfolio-র ভিতরে কেন, আলাদা table-এ নয় কেন?"

**উত্তর:** Portfolio পুরোটা একসাথে পড়া হয় আর project অল্প, তাই embedding-এ **একবার read, JOIN নেই, একটি atomic save**। যা বাড়ে বা visitor লেখে তার আলাদা collection (Q11)।

</details>

#### Q43. "You press Publish. What changes in the database?"

**Answer:** One field: `status` goes from `"draft"` to `"published"`. The public page, home cards and sitemap all use the same rule: published, not private, owner not banned.

**Show it:** `db.portfolios.find({ status: "published", isPrivate: false })`

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "Publish চাপলে database-এ কী বদলায়?"

**উত্তর:** একটি field: `status` `"draft"` থেকে `"published"` হয়। Public page, home card ও sitemap একই নিয়ম মানে: published, private নয়, owner banned নয়।

**দেখান:** `db.portfolios.find({ status: "published", isPrivate: false })`

</details>

#### Q44. "How is `/u/<username>` found so fast?"

**Answer:** `Portfolio.findOne({ username })` uses the **unique index** on `username`, so MongoDB jumps straight to the document (Q14).

**Show it:** `db.portfolios.find({ username: "rahmat-ali" }).explain("executionStats")` says `IXSCAN`.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "`/u/<username>` এত দ্রুত খুঁজে পায় কীভাবে?"

**উত্তর:** `Portfolio.findOne({ username })` `username`-এর **unique index** ব্যবহার করে, তাই MongoDB সরাসরি document-এ চলে যায় (Q14)।

**দেখান:** `db.portfolios.find({ username: "rahmat-ali" }).explain("executionStats")`-এ `IXSCAN`।

</details>

#### Q45. "A visitor sends a message from the contact form. Where does it go, and what stops spam?"

**Answer:** A hidden **honeypot** field, Zod validation, a check that the portfolio is public, then **rate limits** in the database (5 per visitor per hour, 50 per portfolio per day). Then `Message.create` saves it in `messages`, and the owner gets an email.

**Show it:** send a test message, then show it in `messages` and the counters in `ratelimits`.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "Visitor contact form থেকে message পাঠালে সেটা কোথায় যায়, আর spam ঠেকায় কী?"

**উত্তর:** লুকানো **honeypot** field, Zod validation, portfolio public কি না check, তারপর database-এ **rate limit** (visitor-প্রতি ঘণ্টায় ৫টি, portfolio-প্রতি দিনে ৫০টি)। এরপর `Message.create` দিয়ে `messages`-এ save হয় এবং owner email পান।

**দেখান:** একটি test message পাঠিয়ে `messages` ও `ratelimits`-এ দেখান।

</details>

#### Q46. "How are the numbers on the Analytics page calculated?"

**Answer:** Each visit adds one small document to `analyticsevents` (device and referrer, **no IP, no cookie**). A visitor counts once per 30 minutes, and the owner's own visits are not counted. The page runs **aggregation pipelines** (Q23), so only a few result rows come back.

**Show it:** the aggregation of Part H next to the chart.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "Analytics page-এর সংখ্যাগুলো কীভাবে হিসাব হয়?"

**উত্তর:** প্রতি visit `analyticsevents`-এ একটি ছোট document লেখে (device ও referrer, **IP বা cookie নেই**)। Visitor ৩০ মিনিটে একবার গোনা হয়, owner-এর নিজের visit গোনা হয় না। Page **aggregation pipeline** (Q23) চালায়, তাই মাত্র কয়েকটি result row আসে।

**দেখান:** chart-এর পাশে Part H-এর aggregation।

</details>

#### Q47. "Two people choose the same username at the same moment. What happens?"

**Answer:** Both pass the first check, but the **unique index** lets only one save succeed. The other gets error 11000 and sees "That username is taken" (Q16, Q29).

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "দুজন একই মুহূর্তে একই username বেছে নিলে কী হয়?"

**উত্তর:** দুজনই প্রথম check পার হয়, কিন্তু **unique index** শুধু একজনের save সফল হতে দেয়। অন্যজন error 11000 পায় আর "That username is taken" দেখে (Q16, Q29)।

</details>

#### Q48. "The AI helper is limited to 20 requests a day. Can I beat it by clicking very fast?"

**Answer:** No. The check and the `+1` are **one atomic** update, and the unique index on `userId + day` stops a second row, so 50 clicks at once still stop at 20 (Q27).

**Show it:** `db.aiusages.find()`

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "AI helper দিনে ২০টি request-এ সীমিত। খুব দ্রুত click করে ফাঁকি দেওয়া যায়?"

**উত্তর:** না। যাচাই আর `+1` **একটি atomic** update, আর `userId + day`-এর unique index দ্বিতীয় row আটকায়, তাই পঞ্চাশটি click-ও ২০-এ থামে (Q27)।

**দেখান:** `db.aiusages.find()`

</details>

#### Q49. "In the admin panel, how do search, pages and ban work?"

**Answer:** The list is one `find` with `$or` and `$regex` (text escaped), `.skip().limit(25)` for the page, and `countDocuments` for the page count. **Ban** sets `banned: true` and logs the user out; the public page, home cards and sitemap leave banned users out. **Unban** brings everything back.

**Show it:** `db.user.find({ banned: true })`

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "Admin panel-এ search, পাতা আর ban কীভাবে কাজ করে?"

**উত্তর:** List হলো `$or` ও `$regex` (লেখা escape করা) সহ একটি `find`, পাতার জন্য `.skip().limit(25)`, পাতার সংখ্যার জন্য `countDocuments`। **Ban** `banned: true` বসায় ও user-কে logout করে; public page, home card ও sitemap banned user-কে বাদ দেয়। **Unban** সব ফিরিয়ে আনে।

**দেখান:** `db.user.find({ banned: true })`

</details>

#### Q50. "I delete my account. Is my data really gone?"

**Answer:** Yes. `deleteUserData` runs six `deleteMany` calls and deletes the images; then the login library removes `user`, `session` and `account`. MongoDB has no `ON DELETE CASCADE`, so we do it in code (Q31).

**Show it:** with a test account, count documents for that `userId` before and after.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "আমি account মুছলে আমার data কি সত্যিই চলে যায়?"

**উত্তর:** হ্যাঁ। `deleteUserData` ছয়টি `deleteMany` চালায় ও image মোছে; তারপর login library `user`, `session` ও `account` মোছে। MongoDB-তে `ON DELETE CASCADE` নেই, তাই আমরা code-এ করি (Q31)।

**দেখান:** test account দিয়ে মোছার আগে ও পরে ওই `userId`-র document গুনুন।

</details>

#### Q51. "Show me that the data is really in the database."

**Answer:** Open MongoDB Compass with `MONGODB_URI` and show:

1. The 13 collections (Q8).
2. One `portfolios` document: the nested `profile`, `skills` and `projects`.
3. The **Indexes** tab of `portfolios` (Q15).
4. The aggregation of Part H.
5. Change something in the app, refresh Compass, and show the new `updatedAt`.

<details>
<summary><b>বাংলায় (Bangla)</b></summary>

**প্রশ্ন:** "দেখান যে data সত্যিই database-এ আছে।"

**উত্তর:** Compass-এ `MONGODB_URI` দিয়ে connect করে দেখান:

1. ১৩টি collection (Q8)।
2. একটি `portfolios` document: nested `profile`, `skills`, `projects`।
3. `portfolios`-এর **Indexes** tab (Q15)।
4. Part H-এর aggregation।
5. App-এ কিছু বদলান, Compass refresh করে নতুন `updatedAt` দেখান।

</details>
