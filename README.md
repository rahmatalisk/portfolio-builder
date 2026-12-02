# Portfolio Builder

A full-stack web app where students and developers build a personal portfolio,
pick a template and share it at `/u/their-name`. Built with **free services only**.

**Final-year project by Group A – University of South Asia, Dhaka.**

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
student ID and phone number. Cards are changed at **`/team/edit`** (the photo needs the `CLOUDINARY_*` keys):

- Every logged-in user can also see the cards in the dashboard (**Team** in the sidebar).
- **Admins** see an **Add / edit team** button in that section and on the Team page (nobody else does). They can
  edit any card, choose profile photos, add new members and remove the ones they added. No code needed.
- **Group members** can open `/team/edit` themselves, pick their name and type the team access
  code. Set a secret word in `TEAM_ACCESS_CODE` (`.env.local`, and on Vercel) and share it with the
  group. Without it, the form is switched off for non-admins.

> Read [ARCHITECTURE.md](ARCHITECTURE.md) for the folder structure, database
> models, page list and the reasons behind each choice.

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
| `MONGODB_URI`, `GMAIL_*` or `RESEND_API_KEY` + `EMAIL_FROM`, `CLOUDINARY_*`, `GEMINI_*`, `ADMIN_EMAILS`, `TEAM_ACCESS_CODE` | same as on your computer |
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
