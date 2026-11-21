# Johnnie L. Watlington — author site

Next.js 16 (App Router), React 19, TypeScript. Every page is prerendered as static HTML; the only server code is the contact form endpoint.

## Pages

| URL | Page |
| --- | --- |
| `/` | Home: opening section, the book spotlight, both books, about teaser, social links |
| `/books` | Both books |
| `/books/wisdom-of-gods-economy` | Book page with the five Parts and Chapter 1 |
| `/books/blood-on-your-hands` | Book page with all 21 chapters and Chapter 1 |
| `/about` | Full bio and timeline |
| `/contact` | Speaking, interview and bulk-order form |

The Substack signup popup appears on every page once a visitor has scrolled and stayed about 8 seconds.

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
| `NEXT_PUBLIC_SITE_URL` | Live domain, e.g. `https://johnniewatlington.com`. Used for link previews and the sitemap. |
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) so the contact form can send email. |
| `CONTACT_TO_EMAIL` | The inbox that receives contact-form messages. |
| `CONTACT_FROM_EMAIL` | Optional. A sender on a domain verified in Resend. |

Until `RESEND_API_KEY` and `CONTACT_TO_EMAIL` are set, the contact form tells visitors to reach Johnnie on Facebook instead.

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
