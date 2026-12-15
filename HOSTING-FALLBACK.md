# Hosting fallback plan: if Vercel objects to the free plan

**Why this exists:** Vercel's free (Hobby) plan says it is for personal, non-commercial use, and the shop
sells books. The owner chose to stay on free plans (2026-12), so this is the plan if Vercel ever
warns, pauses or blocks the project. Nothing here needs doing now.

## What is at risk, and what isn't

| Part | Where it lives | Affected if Vercel stops? |
|---|---|---|
| Code | GitHub | No |
| Orders, books, customers | Supabase | No |
| Payments | Razorpay | No (only the site that opens the payment window goes down) |
| Emails / WhatsApp | Resend / Meta | No |
| **The website and its API routes** | **Vercel** | **Yes** |
| **The two scheduled jobs** (daily and weekly digest, the weekly backup) | **Vercel Cron** (`vercel.json`) | **Yes** |

So only the hosting moves. No data moves.

## Recommended fallback: Netlify (free plan)

- Netlify's free plan has allowed commercial sites ([announcement](https://www.netlify.com/blog/introducing-netlify-free-plan)).
  **Check the current [pricing](https://netlify.com/pricing) and terms on the day you move.** The free plan
  now runs on monthly credits, and Netlify pauses the sites when they run out.
- It runs Next.js App Router sites, API routes included, through its own Next.js adapter.
- Scheduled jobs: Netlify [scheduled functions](https://docs.netlify.com/build/functions/scheduled-functions/)
  (cron format, UTC) replace `vercel.json` crons.

**Not recommended:** Cloudflare Workers' free plan allows about 10 ms of computing per request, which is
too little for this site's server pages. Free plans that sleep when idle (e.g. Render) make the first
customer wait 30+ seconds, and the scheduled jobs would need waking.

## Steps (about half a day, done by the developer)

1. **Netlify account:** sign up with the shop's Google account (`sangitshreeprakashan@gmail.com`) and
   connect the GitHub repo. Build command `npm run build`. Netlify detects Next.js by itself.
2. **Environment variables:** copy every variable from Vercel → Settings → Environment Variables
   (the list is in `CLAUDE.md`). `NEXT_PUBLIC_*` values are fixed at build time, so add them before the
   first build.
3. **Scheduled jobs:** add one small Netlify scheduled function per job that calls the existing route with
   the secret, e.g. `fetch(SITE_URL + '/api/cron/daily-digest', { headers: { Authorization: 'Bearer ' + CRON_SECRET } })`
   on `0 2 * * *`, and the weekly one on `0 2 * * 1` (same times as `vercel.json`, 7:30 AM India time).
   Vercel sends the secret by itself; Netlify does not, so it goes in the function.
4. **Test on the Netlify address** (`*.netlify.app`): browse, log in with Google, a Razorpay test-mode order,
   the admin panel, and one manual call of each cron route.
5. **Outside services that know the site's address:** add the new address to
   - Supabase → Authentication → URL Configuration (Site URL and redirect URLs; Google sign-in fails otherwise)
   - Google Cloud OAuth client, if it lists the site address
   - Razorpay webhook URL, if one is set
   - `NEXT_PUBLIC_SITE_URL` (canonical links, sitemap, invoice links)
6. **Domain:** once the domain is on the new site, point its DNS at Netlify instead of Vercel (the same
   kind of change as the original domain switch). Customers keep the same address.
7. **Turn Vercel off** only after a day of real orders on Netlify, so the scheduled jobs don't run twice.

## If it's urgent (Vercel paused the site today)

- The shop is down but nothing is lost. Put a note on WhatsApp/Instagram: "orders by WhatsApp for a day".
- Steps 1, 2 and 4 alone get a working site on a `*.netlify.app` address within a few hours. Do 3, 5 and 6 next.
- Paid Vercel (Pro) would also end the issue at once. The owner has decided against paying, but it remains
  the fastest way out if the shop must stay up.
