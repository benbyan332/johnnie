# Johnnie L. Watlington — author site

Next.js 16 (App Router), React 19, TypeScript. Pages are prerendered as static HTML. Blog posts and contact messages are stored in Supabase and managed from a password-protected dashboard.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: opening section, the book spotlight, both books, about teaser, social links |
| `/books` | Both books |
| `/books/wisdom-of-gods-economy` | Book page with the five Parts and Chapter 1 |
| `/books/blood-on-your-hands` | Book page with all 21 chapters and Chapter 1 |
| `/about` | Full bio and timeline |
| `/contact` | Speaking, interview and bulk-order form |
| `/blog` | Blog posts, newest first |
| `/blog/<post-address>` | A single post |
| `/ledger-6q8zt3/reset` | Choose a new dashboard password: opened from the emailed reset link ("Forgot your password?" on the sign-in page) or from "Change password" in the dashboard. Links work once, for 30 minutes. |
| `/ledger-6q8zt3` | Admin dashboard (password): write/edit posts, read contact messages. Not linked anywhere and hidden from search engines. Change the address in `ADMIN_PATH` (`src/lib/admin-auth.ts`) **and** rename the folder `src/app/ledger-6q8zt3` to match. |

The Substack signup popup appears as soon as any page opens. Once a visitor closes it, it stays away for the rest of that visit (see the constants at the top of `src/components/Subscribe.tsx`).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Deploy

Push to GitHub and import the repo on Vercel (zero config), or run `npm run build && npm start` on any Node host.

Environment variables:

| Variable | Purpose |
| --- | --- |
| `NEXT_SITE_URL` | Live domain, e.g. `https://johnniewatlington.com`. Used for link previews and the sitemap. |
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) so the contact form can send email. |
| `CONTACT_TO_EMAIL` | The inbox that receives contact-form messages. |
| `CONTACT_FROM_EMAIL` | Optional. A sender on a domain verified in Resend. |

| `ADMIN_PASSWORD` | Starting password for the dashboard. Changing it signs everyone out. Once the password is reset or changed from the dashboard, the new one is stored (hashed) in Supabase and `ADMIN_PASSWORD` no longer works. |
| `ADMIN_EMAIL` | Optional. Where password-reset links are sent. Defaults to `CONTACT_TO_EMAIL`. Reset needs Resend and Supabase set up, and `NEXT_SITE_URL` in production. |
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` (or a `sb_secret_…` secret key). Server only; never prefix it with `NEXT_PUBLIC_`. |

Contact messages are saved to Supabase (shown in the dashboard) and, if Resend is set up, also emailed. A message goes through if either works.

### Supabase setup (once)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste `supabase/schema.sql`, and run it. This creates the `posts`, `contact_messages` and `admin_settings` tables and the `blog-images` storage bucket.
3. Copy the Project URL and service role key into the environment variables above and restart (or redeploy).

## Where things live

| To change… | Edit |
| --- | --- |
| Which book is in the home page spotlight, and its quote | `spotlight` in `src/lib/site.ts` |
| Book titles, blurbs, prices, ratings, Amazon links, social links | `src/lib/site.ts` |
| Footer credit (add an email to make it a link) | `credit` in `src/lib/site.ts` |
| Sample chapter text | `src/components/Samples.tsx` |
| Home page copy | `src/app/page.tsx` |
| Covers and author photo | `public/img/` (keep the same file names) |
| Colors and type | tokens at the top of `src/app/globals.css` |
| Styles for the inner pages, spotlight, form, footer | `src/app/pages.css` |
| Substack popup timing | constants at the top of `src/components/Subscribe.tsx` |
| Blog and dashboard styles | bottom of `src/app/pages.css` |
