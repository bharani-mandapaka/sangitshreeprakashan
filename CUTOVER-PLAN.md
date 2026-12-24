# Domain switch: moving sangitshreeprakashan.com to the new site

## Where things stand (checked 2026-12-14)

| Item | State |
|---|---|
| Domain registered at | GoDaddy (owner has the login) |
| DNS managed at | **Hostinger** (nameservers `atlas/hyperion.dns-parking.com`). The DNS zone was last changed on 2026-12-10 |
| Old website | Hostinger, live; 37 addresses in its sitemap (`/books`, `/about`, `/gallery`, `/contact`, `/book/58`...) |
| Email records (MX) | **None.** `info@sangitshreeprakashan.com` cannot receive email as things are |
| New website | https://sangit-shree-prakashan.vercel.app |

## Two ways to do it

- **A. Get into Hostinger (preferred).** Change only two records there. Nothing else is touched and it
  can be undone in minutes.
- **B. No Hostinger access.** At GoDaddy, change the nameservers to GoDaddy's own and create the records
  there. This works without the old developer, but **every existing record is left behind**: list them
  first. It also ends the old site. Slower to undo (up to a day).

## Before the day

1. Vercel (Bharani): Project → Settings → Domains → add `sangitshreeprakashan.com` and
   `www.sangitshreeprakashan.com`. Vercel then shows the exact records to create; use those values.
2. Write down the current records (screenshot the Hostinger DNS page). This is the way back.
3. Set the TTL of the `A` and `www` records to 300 seconds a day ahead.
4. Save a copy of anything wanted from the old site (text, photos).
5. Pick a quiet time, not a Monday morning.

## On the day

1. Change the records to Vercel's values (usually an `A` record for `@` and a `CNAME` for `www`).
   Remove the second old `A` record too.
2. Wait until Vercel shows the domain as valid (minutes to an hour).
3. Vercel → Environment Variables: `NEXT_PUBLIC_SITE_URL=https://sangitshreeprakashan.com` (Production),
   then **redeploy**.
4. Supabase → Authentication → URL Configuration: Site URL = `https://sangitshreeprakashan.com`; add
   `https://sangitshreeprakashan.com/**` to Redirect URLs (keep the vercel.app one).
5. Check: home, a book page, `/gallery` and `/book/58` (both should land on a real page), Google sign-in,
   one real order, the admin panel.
6. Google Search Console: add the domain and submit `/sitemap.xml`.

## Email, at the same visit to DNS

- **Sending** (order emails to customers): add the three records Resend gives for the sending domain.
  First settle which Resend account owns it (the domain is claimed by another Resend team).
- **Receiving** at `info@`: needs MX records from whichever mailbox service is chosen. Until then, use
  `sangitshreeprakashan@gmail.com` on the site and in replies.

## If something goes wrong

Put the old records back (from the screenshot). The old site returns within the TTL. Do not cancel the
Hostinger plan until the new site has run on the domain for at least two weeks.

## Payments

The old and new sites use the same Razorpay account and keys. **Do not regenerate the keys.** Once the
domain has moved, the old site no longer takes orders; check Razorpay for payments made on it around the
switch and fulfil them by hand.
