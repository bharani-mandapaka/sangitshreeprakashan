# Tasks — Sangit Shree Prakashan

> This file tracks overall project status across all branches/PRs. As of 2026-10-24 every PR up
> to #33 is merged to `master` and none are open. Branch names mentioned below are where each
> piece was built; they are all on `master` now.
>
> Updated 2026-12-15: everything built so far is merged (critical-error alerts and book sample pages included); Razorpay TEST keys are on Vercel. What is still open is listed in "Open tasks at a glance" right below; the sections after it are history and detail.

## Open tasks at a glance (2026-12-15)

**You or the owner can do now**
1. [x] `delivery-wording-migration.sql` run in Supabase (2026-12-15, owner confirmed it worked).
2. Confirm the Monday backup email arrived at the shop Gmail (first due 2026-12-07).
3. **Do this last (owner's choice, it costs a real payment):** one live test order: Download Invoice button (also in a private window), "3-7 days" wording, Amount Paid, Shipped and Delivered emails with India time, cancel prompt. Also try a cancelled payment and a replayed or tampered payment.
4. Confirm the real dispatch time (the owner said 2 days is the maximum).
5. Run `order-cancelled-migration.sql` if not yet run, read the wording in Admin → Notifications, switch the rule on.
6. Switch on the critical-error alert rule and add recipients (it is seeded off, nobody listed).
7. Add the daily and weekly summary rules if wanted (none exist, so digests go to nobody).
8. Two-step login on the shop Gmail (unconfirmed); confirm international cards are off in Razorpay.
9. Legal pages read on the live site 2026-12-15. Found: (a) `/contact` lists `info@sangitshreeprakashan.com`, which cannot receive mail yet; (b) the footer and contact page show a second phone, +91 933-611-2507, that the legal pages don't, so confirm it is right; (c) the three legal pages still say "Last updated: 15 October 2026" although the delivery wording changed in December; (d) the Privacy Policy says usage counts are kept in the browser, but anonymous page-view counts are recorded on our server (no cookies, no IPs); (e) footer tagline "since decades" should read "for decades"; (f) consider naming a grievance contact (Indian e-commerce rules). Fixes for (a), (c), (d), (e) are on local branch `fix/legal-page-wording` (not pushed); owner confirmed 2026-12-15 that +91 740-845-2828 is the primary and +91 933-611-2507 the secondary number, so (b) is fine. **(g) New finding: the "Send Message" form on `/contact` is a mock** (it only shows a success message after 0.8 s, `app/contact/page.tsx` `handleSubmit`), so no enquiry is delivered anywhere. Needs a real send (email to the shop Gmail) before launch. Then get a professional review of the 7-day damaged-book window, "refund in 5-7 working days", the Kanpur courts line and the data-sharing list.
10. Optional: run `usage-stats.sql`.
11. Resolve the test errors in Admin → System (local testing wrote them to the live table).

**Waiting on Bharani or an outside party**
12. Merge the `chore/launch-hardening` pull request.
13. Check every secret is set in Vercel Production, redeploy, then one end-to-end test on the live address.
14. Supabase Site URL (still localhost, so Google sign-in on the live site goes to localhost).
15. Vercel preview protection: set to "Only Production Deployments" so PR previews open for outsiders.
16. Resend email domain (three DNS records for `mail.sangitshreeprakashan.com`; the domain is claimed by another Resend team) and which Resend account owns production email. Until then customer emails reach only the owner address.
17. Meta Business Verification (2-4 weeks). **On hold (owner, 2026-12-15).** Reason found: status "Unverified / needs more information"; the document submitted on 2026-10-25 for the legal name "Sangit Shree Prakashan" is not an accepted type. Fix: upload a business licence/permit (e.g. Shop and Establishment), a registration certificate (e.g. Udyam, firm registration) or a bank statement/letter whose name matches exactly, then resubmit. Meta lists the address as "Gurudev-Zoo Road, Kanpur Nagar"; the site says "Gurudev Zoo Rd., Kanpur", so make them match. Gates WhatsApp to real customers, WhatsApp login codes, the admin users-page code and the approved login-code template.
18. Hostinger access, and a working `info@sangitshreeprakashan.com` (the domain has no mail records yet).
19. Domain cutover (`CUTOVER-PLAN.md`), then set `NEXT_PUBLIC_SITE_URL`, redeploy, add to Google Search Console and submit the sitemap; swap Razorpay to the live key pair (never regenerate the live key).

**Right before launch**
20. Reset the invoice counter to 1 and clear test orders and test accounts (ask the accountant: one running series or a new one each financial year).
21. Revert the admin alert number to +917408452828, only when the owner says.
22. Full logged-in pass on the live site (Google and phone sign-in, profile, Orders, Wishlist, sign-out; first real check of sign-in, payment and real-order invoices on Next 15).
23. Final content: book descriptions, contents, author bios; real founder-timeline photos.
24. Google sign-in branding: needs Supabase's paid Custom Domain, so not under the free-plan rule; the free part is the Google consent-screen name.

**Later, not needed for launch**
25. Per-person admin accounts and roles; create an order by hand from admin; admin users stored in Supabase.
26. A code on delivery confirmation (needs a product decision).
27. Guest invoice link in the confirmation email, or an order-lookup page.
28. In-site return request form and return tracking (no refund button and no stock restore on cancel, decided).

**Owner's call**
29. Faint gold text contrast; "Learn More" wording; which home page design (and the shadcn redesign, parked).

## Done

### Foundation
- [x] Project setup — Next.js 14, Tailwind, Framer Motion, Zustand (upgraded to Next 15 / React 19 in PR #30)
- [x] Book catalog with category filter and search
- [x] Shopping cart with localStorage persist
- [x] Checkout page with order summary and payment flow (payment step now goes through Razorpay's real widget — see Phase 1's Payments section)
- [x] Homepage with gallery slideshow
- [x] About page with auto-scrolling founder timeline
- [x] Contact page
- [x] Replace all emojis — Devanagari letters for categories, Lucide icons for timeline
- [x] BookCard — persistent View + Add to Cart buttons always visible
- [x] Book detail pages — server component + BookDetailClient, 3D cover animation, specs, related books
- [x] Add missing books to catalog (Swar Vadan Part 1, Raag Shastra Parichay Part 3, Concepts of Vocal Music Class 9–12, Concepts of Instrumental Music Class 9–12, Sangit Saar Class 11, Bal Sangit Parts 1–3, Treasure of Raags & Taals) — 36 unique books
- [x] Real book cover images for all 36 books, prices verified against the print catalogue
- [x] SEO metadata + OG tags on all pages, dynamic per-book metadata, sitemap.xml
- [x] CLAUDE.md and tasks.md
- [x] GitHub repo + Vercel deployment

### Orders & database
- [x] Supabase project + schema (orders, order_items, RLS policies)
- [x] `POST /api/orders/create` — saves order to Supabase, sends confirmation notification on checkout
- [x] Resend domain verification completed once (status has since regressed — see Known Issues in `CLAUDE.md`)
- [x] Vercel env vars wired

### Customer accounts (phone-first, replacing the original email/password + Google plan)
- [x] Phone number + OTP as the sole sign-up/login method — synthetic email + HMAC-derived password under Supabase Auth, mock OTP shown on screen (`lib/phone-auth.ts`, `app/api/auth/phone/*`)
- [x] Separate `/login` (existing users) and `/signup` (new users, required Full Name + optional email) pages, sharing `components/PhoneAuthForm.tsx`
- [x] Forgot/reset-password flow was built, then removed as moot once phone+OTP replaced password auth entirely
- [x] `/profile` page — account overview, Wishlist tab, Orders tab
- [x] Wishlist — heart icon on book cards and detail pages, `wishlist` Supabase table, scoped to the signed-in user via RLS
- [x] Order history — `orders.user_id` (nullable — guest checkout still works), `/profile` Orders tab filtered by it
- [x] Checkout prefill never leaks the synthetic phone-auth email; uses the optional real email instead
- [x] **Google sign-in confirmed working end-to-end** (resolves PR #8 review point 1) — Google Cloud OAuth app + Supabase provider config completed; tested a full round trip (redirect to Google, consent, redirect back, session persists across refresh).
- [ ] **Not just cosmetic — worth prioritizing before real customers use this:** every customer who signs in with Google gets an automated email from Google titled *"You shared some Google Account data with kypqmrfgxeybqzkawogb.supabase.co"* — the raw Supabase domain, not "Sangit Shree Prakashan," right in the subject line (confirmed by inspecting the actual email, not just the mid-flow consent screen, which shows the same domain). To a non-technical customer this could read as a phishing/security warning and generate "is this a scam?" support messages, or scare people off completing sign-in. Root cause: Supabase's OAuth redirect runs through their own shared domain by default. Fix is Supabase's **Custom Domain** feature (paid add-on, needs Pro plan or above) to run auth on something like `auth.sangitshreeprakashan.com` instead, then re-point the Google OAuth Client's redirect URI and re-verify domain ownership in Google Cloud Console. Flagged in the PR #8 update comment.
- [x] Cart-badge hydration mismatch fixed on this branch too (`components/Navbar.tsx`) — same root cause/fix as documented elsewhere, this branch forked before that fix existed and hit it again during Google-login testing.

### Security hardening (from Bharani's two PR #8 reviews)
- [x] Order creation verifies `userId` server-side from the request's bearer token — never trusts a client-supplied value
- [x] `orders`/`order_items` RLS: dropped permissive insert/update policies entirely; SELECT scoped to `auth.uid() = user_id`. All writes now go through service-role-backed routes.
- [x] Admin API routes gated behind a signed httpOnly session cookie (`lib/admin-auth.ts`) instead of a client-side-only localStorage flag — the admin password now lives only in the server-side `ADMIN_PASSWORD` env var, never committed to the repo
- [x] Admin order-status updates moved from the anon-key client to a service-role API route (`app/api/admin/orders` PATCH)
- [x] Fixed the `useShallow` wishlist-selector re-render bug, the lost-wishlist-click-through-login redirect, the wrong post-signup copy, and the `app/books/layout.tsx` title-template regression
- [x] **Phone-login OTP no longer leaks the code to anyone who asks for it in production** (from PR #9's review, code lives on `feature/order-notifications`, inherited here) — `send-otp` used to return the OTP in its response unconditionally, meaning anyone submitting any phone number got that number's login code back, enough to log into or create that account without owning the number. Now fails closed with a 503 in real production instead; still returns the code for on-screen display in dev/preview. Checks `VERCEL_ENV` rather than `NODE_ENV` alone, since Vercel sets `NODE_ENV=production` for Preview deployments too.

### Order-lifecycle notifications (email + WhatsApp)
- [x] `notification_rules.trigger` widened to include `order_shipped`/`order_delivered` (previously only `order_placed`)
- [x] New `orders` columns: `tracking_id`, `courier_service`, `shipped_at`, `delivered_at`, `expected_delivery_date`
- [x] Three customer-facing rules seeded (`audience = 'customer'`) with warm, branded copy — order placed, shipped, delivered — each interpolating `{{customer_email}}`/`{{customer_phone}}` dynamically per order
- [x] Split the email HTML wrapper in `lib/notifications-sender.ts` into admin-facing vs customer-facing, so customer emails no longer render an "ADMIN NOTIFICATION" label
- [x] `app/api/admin/orders` PATCH requires Tracking ID + Courier the first time an order is marked "Shipped"; admin UI (`app/admin/orders/page.tsx`) prompts inline for both before submitting
- [x] Duplicate-send guard: notifications for shipped/delivered only fire the first time `shipped_at`/`delivered_at` moves from null to set, however many times the status is later toggled
- [x] Removed the old hardcoded duplicate order-confirmation email in `app/api/orders/create` — `fireNotifications()` is now the sole sender
- [x] Fixed a real bug found during testing: `resend.emails.send()` doesn't throw on API-level failures, so a rejected send was being logged as `status: 'sent'` with no error — now checked and surfaced
- [x] `notification-workflow-user-stories.md` and product-manager framing written before the build
- [x] **Customer OTP delivery via WhatsApp** (this branch, `feature/whatsapp-otp`) — `lib/whatsapp-otp.ts`, wired into `POST /api/auth/phone/send-otp`, chosen over a paid SMS provider (MSG91/Twilio) — **decision confirmed 2026-10-15: SMS is dropped, WhatsApp is the only OTP channel** — since it reuses the same Meta Business verification already planned for order notifications instead of a second paid integration. Falls back to the existing on-screen mock (outside real production, per the security fix above) until `WHATSAPP_PHONE_NUMBER_ID`/`WHATSAPP_TOKEN` are set **and** an Authentication-category template is created + approved in Meta's WhatsApp Manager (name/language must match `WHATSAPP_OTP_TEMPLATE_NAME`/`WHATSAPP_OTP_TEMPLATE_LANG` in `.env.example`).

### Catalog management (books table + admin UI)
- [x] New Supabase `books` table (public SELECT, service-role-only writes) seeded with all 36 books migrated from the static `lib/books.ts` array
- [x] `lib/books-data.ts` — async, server-safe reads (`getAllBooks`, `getBookBySlug`, `getBookById`, `getBooksByIds`, `getBooksByCategory`, `getFeaturedBooks`)
- [x] `app/api/admin/books` (POST/PATCH/DELETE) — service-role, admin-cookie gated, validates category/level/language and catches duplicate-slug conflicts
- [x] Every storefront consumer switched from the static array to the live table: homepage, `/books` (split into a server component + `components/BooksListClient.tsx` since a `'use client'` page can't be async), book detail pages + related books, sitemap, profile wishlist tab
- [x] `/admin/books` — list with search/category/bundle-only filters, create/edit form (all fields including authors/tags as line/comma-separated text), delete with inline confirm. Bundles use the same form via the "Bundle Set" checkbox — no separate bundle UI needed.
- [x] `lib/books.ts` deliberately left in place (types + `categoryMeta` still imported everywhere) with its static array and helpers now dead code — not deleted, per the chosen migration approach
- [x] Default catalog ordering fixed — bundles first, then individual books grouped by series with parts in numeric order, instead of a flat alphabetical sort that scattered series and bundles randomly
- [x] Real cover-image upload — public Supabase Storage `covers` bucket, `POST /api/admin/books/upload-cover` (service-role, 5MB limit, JPG/PNG/WebP/AVIF), live thumbnail preview + upload button in the admin form, with the path/URL still directly editable for the legacy `/covers/*.jpg` books. `next.config.mjs` allow-lists `*.supabase.co` for `next/image`.
- [x] Fixed the admin book-form modal clipping at the top on shorter viewports (flexbox + `overflow-y-auto` scroll bug) — switched to a plain block layout with `mx-auto` centering that scrolls correctly
- [x] **Storefront now picks up catalog changes without a redeploy** (PR #9 review) — `/admin/books` writes call `revalidatePath()` for `/`, `/books`, the affected book's detail page, and `/sitemap.xml`, since those pages had no revalidate/dynamic export and were caching indefinitely.
- [x] **Faster book pages** (branch `perf/faster-customer-site`, merged as PR #20) — on Vercel, clicking a book felt slow because `/books/[slug]` was the only dynamic storefront route (`ƒ` in the `next build` table): every click re-queried Supabase (book + related books), 0.6–1.3s measured, uncached (`no-store`). Added `generateStaticParams` so every book page is built in advance (`●`), measured locally at ~10–30ms. Also `revalidate = 3600` on the home, `/books` and book pages as a safety net for edits made straight in Supabase (admin edits still refresh pages immediately via `revalidatePath`), and `sizes="48px"` on the Navbar/Footer logos so they stop requesting a full-width image. Books added later are built on first visit.
- [x] **Admin edit-form staleness fix** (found while testing PR #9/#10) — opening a book's Edit form now refetches that book's current row fresh from Supabase, instead of trusting a possibly-stale in-memory list; the form always resends every field on save, so a stale cached row could silently revert changes made elsewhere.

### Security, speed and accessibility check, 2026-12-05 (branch `chore/security-a11y`)
- [x] `npm audit`: Next.js 15.5.28 → **15.5.29** (fixes 3 Next.js advisories) and `ws` 8.22 → 8.23 (used by Supabase realtime). Left: the older PostCSS bundled inside Next.js; it only runs at build time on our own CSS, so it can't be attacked from outside, and clearing it needs Next 16 (a big upgrade, not before launch).
- [x] Protective headers on every page (`next.config.mjs`): X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy; the "X-Powered-By: Next.js" header removed. No Content-Security-Policy yet (Razorpay, Google sign-in and Supabase each need allowances; a wrong one breaks payments). Worth adding after launch, in report-only mode first.
- [x] Checked: admin APIs return 401 without the admin login; the Supabase service key is only imported by server code; no secret files in git.
- [x] PageSpeed (mobile, live site): home Accessibility 89 / Best Practices 100 / SEO 92; Books Performance 88 / Accessibility 88 / Best Practices 100 / SEO 100. Largest image shows at about 4 s on a slow phone connection.
- [x] Accessibility fixes: a `<main>` landmark on public pages (`SiteShell`), a name for the Books sort dropdown, 24px tap areas for the slideshow dots (same look), footer column titles h4 → h2 (same look).
- [ ] Owner's call (design): some small gold text is too faint to read easily (contrast), e.g. the Hindi subtitles (`text-gold/50`) and the 10px category labels on book cards (`text-gold/70`). Brightening them slightly would fix it.
- [ ] Optional wording: the home page "Learn More" link could say "Learn More About Us" (search engines prefer descriptive link text).
- [x] `HOSTING-FALLBACK.md`: where and how to move if Vercel objects to the free plan (Netlify recommended).

### Admin invoice printing (Bill of Supply)
Scoped to a single admin-panel-only story — see `order-invoice-user-stories.md`. Modeled on
the business's real existing invoice (Invoice #469), not the earlier Amazon.in example that
was ruled out — no GSTIN/HSN/tax fields, just a plain Bill of Supply.
- [x] `lib/seller-details.ts` — letterhead (name/address/phone), reusing `CONTACT` from `lib/utils.ts`
- [x] `orders.invoice_number` column + `orders_invoice_number_seq` sequence + `next_invoice_number()` RPC (`invoice-number-column.sql`, isolated per the transactional-rollback lesson from the books-table migration)
- [x] `GET /api/admin/orders/[id]/invoice` — service-role, admin-cookie gated; lazily assigns `invoice_number` on first print rather than at order-creation time
- [x] `/admin/orders/[id]/invoice` — print-ready page: logo + business details left, "BILL OF SUPPLY" centered, Bill To, line items, Grand Total/Delivery Fee (always ₹0 — no shipping-charge feature exists)/Total Paid, Authorised Signatory footer
- [x] "Print Invoice" link added to each order row on `/admin/orders`
- [x] Invoice markup extracted to `components/admin/InvoiceSheet.tsx` for reuse
- [x] Bulk printing: per-order checkboxes + header "select all" (scoped to the current filter) on `/admin/orders`, a "Print Selected (N)" button, `GET /api/admin/orders/invoice-batch` (sequential invoice-number assignment, preserves selection order), and `/admin/orders/print-batch` — renders every selected invoice with a page break between them and auto-opens the print dialog once loaded. (The auto-open never actually fired until PR #33, 2026-10-24: setting a "printed" state flag re-ran the effect, whose cleanup cancelled the print timer. Now a ref, set only when the print fires.)
- [ ] **Before this goes live:** `invoice-number-column.sql` has been run in Supabase and works. The owner decided the website's invoices start at **1** (a separate series from the business's earlier manual invoices), and the SQL files now say so. Because test invoices consume numbers (assigned on first print), once the test orders are cleared run `alter sequence orders_invoice_number_seq restart with 1; update orders set invoice_number = null;`. Still to confirm with the accountant: one running series, or a fresh series each financial year.
- [x] Customer-facing "Download Invoice" — `/profile` Orders tab only (logged-in customers). `GET /api/orders/[id]/invoice` (bearer-token auth, ownership-checked, 404s rather than 403s on mismatch) + `/orders/[id]/invoice` page, both reusing `InvoiceSheet`.
- [x] Customer invoice page header-overlap fix (found while testing) — the page had no top padding accounting for the site's fixed Navbar, and its own toolbar was `sticky top-0`, both fighting for the same spot at the top of the viewport.
- [x] Checkout-success-screen "Download Invoice" — built (`feature/confirmation-invoice-link`): a private, 90-day link code (`lib/invoice-link.ts`) returned by `/api/checkout/verify`, so guests get their invoice right after paying; no SQL to run.
- [ ] Guest invoice later on: put the same link in the order-confirmation email/WhatsApp (needs the Resend domain), or build an order-lookup-by-ID-and-phone page — deliberately not built yet.

---

## Since 2026-10-24

### Delivery wording and returned orders (branch `chore/delivery-text-and-returned-revenue`, stacked on `fix/await-status-notifications`)
- Decided 2026-12-03 by the owner: dispatch within **2 days**, delivery **3-7 days** (depends on the city), shipping **free**; a returned-and-refunded order does **not** count as revenue but its data stays (status Returned, shown on the dashboard and Orders header); a replacement keeps the order as Delivered so it counts.
- [x] Wording changed on the checkout confirmation screen, the Shipping page and the order-placed email; revenue excludes returned orders (admin dashboard, Orders header, daily and weekly digests).
- [x] Merged (#44). Still to do by the owner: run `delivery-wording-migration.sql` once in Supabase (fixes the sentence "reach you by ..." in the live order-placed email); tracked in the list at the top.
- [ ] Owner still to confirm the real dispatch time ("2 days" is what they said is the maximum).

### Built and merged (owner steps left on the first)
- [ ] **Critical-error alerts** (merged) — `feature/critical-error-alerts`. New trigger `critical_error` (`lib/critical-alert.ts`, max 5 alerts an hour) so a paid-but-not-saved order alerts the admin. `critical-error-alert-migration.sql` seeds a rule that is **off with no recipients**; it has been run on the live database. Switch the rule on and add recipients in Admin → Notifications.
- [x] **Book sample pages ("Look inside")** (merged) — `feature/book-sample-pages`. Up to 8 page images per book, uploaded in Admin → Catalog, shown as thumbnails and a full-screen viewer (`components/SamplePages.tsx`). `book-sample-pages.sql` has been run on the live database.

### Order-cancelled message (branch `feature/order-cancelled-notification`, stacked on `fix/await-status-notifications`)
- [~] Merged; owner steps left (run the SQL if not yet, switch the rule on). Found in Test D (2026-12-01): cancelling an order told the customer nothing. Added the `order_cancelled` trigger, a customer rule (email + WhatsApp, wording mentions the 5-7 working day refund), and a confirmation prompt in the admin Orders list that reminds the admin to refund by hand in Razorpay. **Run `order-cancelled-migration.sql` in the Supabase SQL editor**, read the wording in Admin -> Notifications and switch the rule on when happy; it is seeded off. The code works before the SQL is run (it just finds no rule).
- Decided 2026-11-05: no refund button and no stock restore on cancel; refunds stay manual in the Razorpay dashboard (see CLAUDE.md, Admin panel -> Orders).

### Week of 2026-12-01: owner checks, decisions and pre-launch polish (branch `chore/prelaunch-polish`)
- [x] Owner checks done: Razorpay live account captures payments **automatically**; payment methods UPI, cards and netbanking; settlement bank account verified. The two secret-looking files in the OneDrive project folder were deleted.
- [x] Decided: stay on the free Vercel and Supabase plans (risks accepted, see the free-plan section); **phone login shown as "coming soon"** until WhatsApp codes work (`lib/features.ts`, env `NEXT_PUBLIC_PHONE_LOGIN_ENABLED`, also refused by the send-code API).
- [x] Checkout says under the phone field that order updates go to WhatsApp and email.
- [x] Phone menu tabs now look like the desktop tabs (spaced capitals, current page gold and underlined).
- [x] Admin Notifications shows the real digest times (7:30 AM India time, not 8:00).
- [x] 13 style classes with opacity values Tailwind doesn't have (`/2`, `/3`, `/8`, `/12`) fixed; they did nothing, so default colours showed (e.g. a grey border instead of a faint one).
- [x] `OWNER-MANUAL.md`: day-to-day running, statuses, manual refunds, invoices, catalog, notifications, alerts, what to do when something goes wrong, backups, who holds which account.
- [ ] **No daily or weekly summary rule exists** in the live database, so the digests go to nobody. Add one in Admin → Notifications if the owner wants them.
- [ ] Owner still to do: two-step login on the shop Gmail (if not done), legal pages, contact details, test `info@sangitshreeprakashan.com`, Hostinger access, the Meta rejection reason.

### Found on 2026-10-26 while testing Razorpay
- [ ] **Customer confirmation email is rejected by Resend** — until a domain is verified it only sends to the owner address (`sangitshreeprakashan@gmail.com`), so no outside customer gets an email. Order WhatsApp to the admin number did send. Test emails with the owner address as the customer email until the domain is verified.
- [ ] **Local testing writes to the live `error_logs`.** The preview server posted "hideName is not defined" to the real table; resolve those on Admin → System. Do not point local tests at the live database when avoidable.
- [x] **Notification tables locked on the live database (2026-11-05).** The two `drop policy` lines were run; the public key now reads 0 rows from `notification_rules` and `notification_logs` and its writes are refused (401), while the service-role client still reads both. Customer emails and phone numbers in the logs are no longer exposed. Still worth confirming with the next real order that the admin and customer notifications arrive.

### Staying on the free plans (decided 2026-12-03) and the weekly backup (branch `feature/weekly-backup-email`)
- Decision: the owner will not pay for Vercel Pro or Supabase Pro. Risks accepted: Vercel's Terms (section 4) limit Hobby to personal or non-commercial use and let Vercel remove a Hobby deployment without notice; Supabase Free pauses a project after a week of inactivity and has no automatic backups (500 MB database, 1 GB storage).
- [x] Weekly backup email built: every Monday the weekly digest job emails a gzip of the data tables plus a how-full-are-the-free-plans note (`lib/backup.ts`, `lib/backup-email.ts`); `scripts/restore-backup.mjs` reads the `.json.gz`. Tested against stand-in services (31 checks: normal week, near-full warnings, email refused, database unreadable, wrong secret, admin download, restore script).
- [x] **Before merge (blocker from review):** set `CRON_SECRET` in Vercel Production (any long random string). It was never set, so the cron routes were open to anyone; they now refuse to run in production without it (`lib/cron-auth.ts`), which would also stop the daily and weekly digests until it is set. **Done; checked 2026-12-14: the live cron route answers 401 without it.**
- [ ] After merge: run `usage-stats.sql` once in Supabase (optional; shows the real database size), and check the first Monday's email arrives.
- [x] Still to do for the free setup: a written fallback plan (where to move if Vercel objects), and confirm the daily digest job keeps the Supabase project active. **Done: `HOSTING-FALLBACK.md`; the daily job runs every day and reads the database, which keeps the project active.**

### Home page redesign (merged; branch `feature/home-banner-library`)
- Decided: the curved-library photo (Unsplash, free licence) as the home banner, text on the left, the existing content kept but the WhatsApp button removed and the line "Our platform is dedicated to providing authentic and comprehensive books on theory, practical, and history of Hindustani Classical music." added; a tiny publisher line under the extra-bold title; no logo in the banner; the navbar name hides on the home page until the visitor scrolls; tabs are plain regular-weight capitals with a gold underline on the current page; search, account and cart are round dark glass buttons.
- Theme: kept Royal Crimson & Gold, with a deeper, shaded maroon and a soft crimson glow behind every page (lighter in the middle, darker at the sides) instead of near-black. Other themes were previewed (Midnight Indigo, Sandalwood & Peacock) and rejected; the preview sheets live in `design-options/` outside the repo.
- Lesson: the Tailwind colour settings only reload after restarting the dev server with `.next` cleared; a stale server previews the old colours.
- Still to check before committing: phone view, cart drawer, checkout, About, admin and invoice with the new colours.

### SEO and the site address (branch `chore/robots-and-site-url`)
- [x] `robots.txt` added (it returned 404), and the site address now lives in one place (`lib/site.ts`, setting `NEXT_PUBLIC_SITE_URL`). Every public page (home, About, Contact, All Books, each of the 36 book pages, Privacy, Terms, Shipping) has a canonical link and `og:url`; checked on the built HTML of all 43 pages with the default address and with `https://sangitshreeprakashan.com`.
- [ ] **At the domain switch:** set `NEXT_PUBLIC_SITE_URL=https://sangitshreeprakashan.com` in Vercel Production and redeploy, then add the domain in Google Search Console and submit the sitemap. The six admin links in the default notification templates still use the Vercel address (they keep working).

## Remaining work (as of 2026-10-24)

> Consolidated list, grouped by who can move each item. Details live in the sections below.

### 2026-12-14: merged, and what to check
- [x] Merged into master: invoice link (#38), weekly backup email (#43), delivery wording and returned orders (#44), pre-launch polish (#45).
- [ ] Owner: did `delivery-wording-migration.sql` run in Supabase? (Admin → Notifications → new-order customer email must say "reach you within ...", not "reach you by within ...".)
- [ ] Owner: did the Monday backup email arrive at the shop Gmail (first one due 2026-12-07)?
- [x] Domain switch written up in `CUTOVER-PLAN.md`; old-site addresses `/book/<n>` and `/gallery` now redirect (no 404s after the switch).
- [ ] One live test order after these merges: Download Invoice button (also in a private window), "3–7 days" wording, Amount Paid, Shipped and Delivered emails with India time, cancel prompt.

### Waiting on Bharani or an outside party (blocks launch)
- [~] **Vercel Production environment variables** — **partly done:** on 2026-10-21 the live admin login answered "Admin login is not configured on the server"; by 2026-10-22 it answers "Incorrect password", so `ADMIN_PASSWORD` has been added. Not checked, so assume still missing until someone confirms each one: orders, email, WhatsApp and phone login can't work live without the rest. The full list to have in Production: `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `PHONE_AUTH_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TOKEN`, `CRON_SECRET`, then redeploy (Vercel only applies new variables to new deployments). `.env.local` never reaches Vercel because it is git-ignored.
- [x] **Merge the open PRs** — done. Saved addresses merged 2026-10-21 (#19; originally #18, which was merged into the already-merged PIN branch and so never reached master). Everything else merged 2026-10-24, in this order: #21, #24, #26, #27, #25, #28, #20, #22, #23, #29, #31, #32, then #33 and #30 (Next 15). #25 was meant to go before #26/#27; GitHub wrongly reported a conflict on it (two merge bases), so master was merged into its branch first. The final code is the same either way, and the combined result was built and checked before anything was merged.
- [ ] **Supabase Site URL** — still localhost, so Google sign-in on the live site redirects to localhost. Set it to the live address (Authentication → URL Configuration) and add preview addresses to the Redirect URLs if previews need Google sign-in.
- [~] **Razorpay keys on Vercel** — **TEST keys are in and working** (Bharani added them to Production on 2026-10-26; Preview should also use test keys, never live). **Live keys** still need Bharani's GST/PAN verification; at cutover swap both Production values for the real live pair (the same live key the old site uses — never regenerate the Live key) and redeploy. Env-var changes only apply to deployments made after saving.
- [ ] **Email domain** — the three DNS records for `mail.sangitshreeprakashan.com` (see Notifications below), and a decision on which Resend account owns production email.
- [ ] **Meta Business Verification** (2–4 weeks) — gates WhatsApp to real customers, WhatsApp login codes and the admin users-page code.
- [~] **Domain cutover plan** — written in `CUTOVER-PLAN.md`; the old site still serves `sangitshreeprakashan.com` until the switch.
- [ ] **Vercel preview protection** — preview deployments sit behind a Vercel login (team `meetbharani91-5980s-projects`), so nobody outside the team can open a PR preview. Settings → Deployment Protection → "Only Production Deployments" opens them.

### Before launch, mostly quick
- [~] End-to-end payment test — **partly done 2026-10-26:** `create-order` returned a test order; one successful test payment saved order `SSP-LKMH4B7C` (status confirmed, ₹1,420, Razorpay order and payment ids stored); a failed attempt (an international test card is refused by the account, which is correct) created no order. **Still to do:** the cancelled-payment path, replay and cart-tamper attempts, and what cancelling a paid order does (refund or status only — not yet checked).
- [x] ~~Run the notification-policy drop SQL~~ — done 2026-11-05 (see the Since 2026-10-24 section above).
- [ ] **Revert the temporary admin alert number** to +917408452828 (currently +918874592121 for testing) — only when the owner says so.
- [ ] Reset the invoice counter to 1 and clear the test orders and test accounts.
- [ ] Google sign-in branding (needs Supabase Custom Domain, plus the Google consent-screen name).
- [ ] Confirm the legal wording and the real dispatch time. (Delivery time 3-7 days and returned orders not counting as revenue were decided 2026-12-03 and are built.)
- [ ] Manual logged-in pass on the live site (Google/phone sign-in, profile, Orders, Wishlist, sign-out) once login works there. Now also the first real check of sign-in, payment and real-order invoices on Next 15 / React 19 (PR #30 was only tested locally, where `.env.local` has a placeholder service-role key and no Razorpay keys).

### Next work, no outside dependency — **all built 2026-10-22/23, all merged 2026-10-24**
- [x] **Stock / availability** — two steps. `feature/out-of-stock` (#21): the admin's In Stock / Out of Stock switch now takes effect (cards and the book page show "Out of stock" with the buy button disabled; `create-order` refuses a sold-out book with a 409; `verify` deliberately does not check, so a customer who already paid still gets their order). `feature/stock-quantity` (#25): copies can be counted (`books.stock_quantity`, `stock-quantity.sql`); `take_stock()` takes copies off after a verified payment and records an oversell as a critical error; `create-order` refuses more than what's left; the cart drawer and checkout warn about a sold-out or short book already in a saved cart, with Lower-to-N / Remove buttons. Admin → Catalog has a "Copies left" field.
- [x] **Abuse limits** — `feature/abuse-limits` (#23): admin login 5 wrong passwords per IP per 15 min; login codes 10 per IP and 5 per number per hour; code checks 20 per IP per 15 min. Counted in `rate_limit_hits` (`rate-limits.sql`), falling back to in-memory counting if the table is missing. A locked-out IP waits the 15 minutes even with the right password. Not covered: rotating IPs against the shared admin password (real fix = per-person admin accounts, Phase 2).
- [x] **Error monitoring and backups** — `feature/error-monitoring` (#24): errors recorded in `error_logs` (`error-logs.sql`), grouped when identical; "paid but needs help" cases recorded as critical with the customer's details; friendly crash page that reports to the log; Admin → System lists errors with a sidebar count, and has a **Download backup** button; `scripts/restore-backup.mjs` restores from it (preview first, never deletes); `BACKUP-AND-RESTORE.md`. Digests can show `{{open_errors}}`. **Not built:** push alerts (WhatsApp/email) for critical errors — needs the Resend domain / Meta verification. Supabase's own backups are a separate question (check the plan in the Supabase dashboard).
- [x] **Speed** — `perf/faster-customer-site` (#20): book pages pre-built (were rebuilt on every click, 0.6–1.3 s). `perf/lighter-javascript` (#27): Supabase's browser library (~60 KB) no longer in every page's first download, and framer-motion's lighter `m` components; home page JS 213.6 → 146.3 KB gzip (First Load JS 209 → 122 kB; the Next 15 upgrade, #30, then added back about 10 kB). **Still open:** check the Supabase project region (Settings → General; Mumbai `ap-south-1` matches the Mumbai Vercel region), and the Google Fonts weights.
- [x] **Real analytics** — `feature/real-analytics` (#26): anonymous page views, add-to-cart and checkout starts in `analytics_events` (`analytics.sql`); no cookies, no stored IPs (a one-way, daily-rotating hash); skips bots and admin browsing; the dashboard shows real numbers for 7 or 30 days; digests report real visitors. The old seeded fake numbers (1,247 visits etc.) and `lib/analytics-store.ts` are deleted.
- [x] **Book content** — `feature/book-details` (#28): optional ISBN, edition, pages, year, table of contents and author note per book (`book-details.sql`), edited in Admin → Catalog and shown on the book page only when filled in, plus schema.org Book structured data. **Still needed from the owner:** the actual descriptions, contents and author bios; real founder-timeline photos. Sample pages are not built.
- [x] **Repo hygiene** — `chore/ignore-scratch-folders` (#29): `.claude/`, `.cleanup-scratch/`, `.old-docs-removed/`, `outputs/`, `audit-report.txt` and `.next.stale*/` are now git-ignored. **Nothing was deleted.** Safe to delete by hand in the project folder: `.next.stale.*` (223 MB old build), `.cleanup-scratch/` (5 MB of old temp copies) and `outputs/` (an identical copy of a doc already in the repo). `.old-docs-removed/` holds three old docs and `.claude/launch.json` is the dev-server config for Claude Code, so look before deleting those.
- [x] **Next.js security patches** — `chore/upgrade-nextjs-15` (#30, merged 2026-10-24): Next 14.2.35 → 15.5.28 and React 18 → 19 (`npm audit` critical 1 → 0, including the Image Optimizer remote-code-execution advisories). All of Next's own advisories are fixed from 15.5.28. What remains is build tooling (tailwindcss, postcss, eslint-config-next; Next's remaining flag is only its bundled PostCSS), fixable only with Next 16 / Tailwind 4 and not a runtime exposure. Route params are now promises (book page, two invoice routes, two client invoice pages). Shared First Load JS grows 87 → 103 kB. **Tested before merging** by building master + #30 locally: the build passes with all 36 book pages pre-built, `npm audit` shows 0 critical (1 high, 4 moderate, all build tooling), book pages and their structured data are correct, the cart works with no hydration errors, the image optimizer still serves AVIF/WebP, checkout works up to Pay (PIN autofill included), and the five `params` call sites, the invoice routes' auth checks and the invoice pages (with stub order data) all work. **Not tested:** real sign-in, a real payment, invoices for real orders — see "Before launch" above.
- [x] **Admin password show/hide toggle** (#32) — eye button on the admin login's password field.
- [x] **"Print Selected" auto-print fix** (#33) — see Admin invoice printing above.

#### SQL to run once in the Supabase SQL editor — done
`rate-limits.sql` · `error-logs.sql` · `stock-quantity.sql` · `analytics.sql` · `book-details.sql` have all been run on the live database (checked 2026-10-24: every column and table exists).

#### Found while doing this, fixed in `fix/daily-digest-window` (#31)
- [x] **The daily digest reported almost nothing.** It counted orders from midnight UTC, but the cron runs at 02:00 UTC (7:30 AM IST), so "today's orders" covered about two hours. It now reports the whole previous day in India time (00:00 → 00:00 IST), and the date in the message is that day. The same fix is also on `feature/real-analytics`, so the visitor numbers and the order numbers describe the same day.
- [x] **A missing `RESEND_API_KEY` crashed every notification, not just the digests.** The email client was created before any rule was read, so WhatsApp-only rules (e.g. the admin order alerts) never sent either. It is now created only when an email is actually sent: with no key that one email fails with a clear message in the notification log, and WhatsApp and the other rules carry on. Checked with no key set: WhatsApp-only rule sent, email-only rule failed cleanly, a both-channels rule was recorded as partial.

### Later (Phase 2)
- [ ] Per-person admin accounts and roles; create orders by hand from admin; admin users in Supabase; real admin OTP (needs Meta); a code on delivery confirmation (needs a product decision).

---

## Phase 1 — Customer-facing (make it real for buyers)

> Goal: a customer can browse, pay, and receive confirmation. Orders land in a real database.
> Supabase ✓ · Customer accounts ✓ · Order-lifecycle notifications ✓ (code-complete, blocked on Resend domain) · Razorpay ✓ code-complete, blocked on real keys.

### Payments — code-complete, blocked on real API keys
All three stories in `razorpay-integration-user-stories.md` are built:
- [x] `orders.razorpay_order_id` / `orders.razorpay_payment_id` columns (`razorpay-columns.sql`) — **run against the live database, confirmed**; also now includes a unique index on `razorpay_payment_id` (see replay-block item below)
- [x] `lib/razorpay.ts` — order creation (raw fetch + Basic Auth, no new npm dependency) + signature verification (Node `crypto` HMAC) + `getRazorpayOrder()` (fetches the real order state, used by the amount-tie check below)
- [x] `lib/books-data.ts`'s `computeVerifiedSubtotal()` — recomputes the cart total from real book prices, used by both routes below so the client's price/subtotal is never trusted
- [x] `POST /api/checkout/create-order` (Story 1) — creates the Razorpay order, writes nothing to Supabase
- [x] `POST /api/checkout/verify` (Story 2) — verifies the signature server-side, only then saves the order + fires `order_placed`; rejects and logs an invalid/forged signature (Story 3, AC5)
- [x] `app/checkout/page.tsx` rewritten — real Razorpay checkout.js widget replaces the old mock UI entirely; handles success, `payment.failed` (Story 3, AC2), and widget dismissal/cancel (Story 3, AC1) without leaving the customer confused or creating orphaned orders
- [x] Retry behavior resolved: each retry creates a **fresh** Razorpay order (no reuse/idempotency) — since nothing is saved to Supabase until `verify` succeeds, this can't create duplicates (Story 3, AC4)
- [x] **Cart tied to the actual payment** (PR #11 review) — `verify` used to recompute the subtotal from whatever cart was submitted in the request, without checking it against what was actually charged for that Razorpay order. A genuinely-valid signature from paying for a cheap cart could've been replayed against `verify` with a different, pricier cart and saved as confirmed with nothing paid for the gap. Now fetches the real order via `getRazorpayOrder()` and rejects unless `status === 'paid'` and `amount_paid` matches the recomputed subtotal exactly.
- [x] **Payment replay blocked** (PR #11 review) — `verify` rejects if `razorpay_payment_id` is already attached to an existing order, backed by a unique DB index as a second line of defense against two near-simultaneous requests for the same payment.
- [x] **`POST /api/orders/create` deleted** (PR #11 review) — confirmed nothing called it anymore; it created a confirmed order unconditionally with no payment involved at all, a full bypass around the payment flow.
- [x] **Shipping-details validation** (found in QA 2026-10-12: a 5-digit phone and a 2-digit PIN went straight through) — new `lib/checkout-validation.ts` (name, email, 10-digit Indian mobile starting 6–9 with optional +91/0 prefix normalised to `+91XXXXXXXXXX`, address, city, state, 6-digit PIN not starting 0). The checkout form shows the specific message under each bad field, outlines it in red, focuses the first one and stays on the details step. `POST /api/checkout/create-order` re-checks the same rules and answers 400 + `fieldErrors` **before** a Razorpay order exists (rejecting later, in `verify`, would leave a customer charged with no order); the page then returns them to the details step. 20 checker cases pass, plus bad/missing/valid requests against the route and the form in a browser. Note: `verify` still trusts the details the page sends it (it can't reject after payment), so this stops honest mistakes rather than a deliberately forged request.
  - **Real PIN-code check** (branch `feature/pincode-validation`): beyond the 6-digit format, the PIN must exist in the **official All India Pincode Directory** (Department of Posts via data.gov.in, Government Open Data License - India), bundled in the repo as `data/pincodes.json` (426 KB, **19,586 unique PINs**, 36 states/UTs, 749 districts; built `2026-10-20` from 165,627 post-office rows). No outside service at runtime — lookups (`lib/pincode-lookup.ts`, server-only, used by `GET /api/pincode?code=` and `POST /api/checkout/create-order`) are instant and can't be taken down by a third party; `lib/pincode.ts` holds only the browser-safe helpers. **The PIN field comes first** (Phone → PIN → City / State → Address, with a hint "Enter your PIN code first — we'll fill in your city and state"). As soon as all 6 digits are typed the form shows `✓ <districts>, <state>` and **State and City follow the PIN every time it changes** (City = the PIN's most common district, with the others offered as one-tap "Also in:" choices; edits made afterwards for the same PIN are kept). A border PIN keeps the customer's state if it is one of its states and otherwise switches to the PIN's main state; a PIN with no state on record leaves State alone; a PIN that isn't listed changes nothing. A PIN that isn't listed (e.g. 999999) is flagged and blocks until the customer ticks **"My PIN code is correct"** (the list is refreshed about yearly, so brand-new PINs can lag — a real customer is never locked out); `create-order` re-checks before any payment starts and honours the tick (`pincodeConfirmed`). A State that clearly doesn't match blocks with one-tap **"Use <state>"** buttons; matching is lenient (Delhi/NCT of Delhi, Orissa/Odisha, Uttaranchal/Uttarakhand…), the server does not block on state mismatch, **52 border PINs list several states and any of them is accepted** (e.g. 396230 Gujarat / Dadra & Nagar Haveli, 110025 Delhi / Uttar Pradesh), and the ~100 PINs with no state in the source are never held against the customer. **Verified:** all 19,586 PINs from the original government CSV were checked against the running site — 19,586 found with exactly the source's states, and 0 of 3,000 random non-listed numbers wrongly accepted; plus the form in a browser (autofill, wrong state + one-tap fix, border PIN, no-state PIN, fake PIN + tick, real PIN through to payment). **Refresh yearly:** download the latest CSV from data.gov.in, run `node scripts/build-pincodes.mjs <csv path>`, commit the regenerated `data/pincodes.json`. Known limits: city isn't checked against the PIN (post-office and district names vary), and a customer who ticks the box can still enter a PIN that isn't real.
- [x] **Saved addresses for returning customers** (branch `feature/saved-addresses`, built on `feature/pincode-validation`): a signed-in customer no longer retypes their address on every order. At checkout the **"Save address"** tick (on by default, with an optional name such as Home/Office) keeps the address when they continue to payment; saved addresses show as cards under "Your saved addresses" (one tap fills name, phone, PIN, city, state and address), **"+ Use a new address"** clears the fields, and the **default address fills in automatically** when checkout opens. Duplicates are skipped, the first address saved becomes the default, and a saved address keeps the customer's own city name (the PIN lookup does not overwrite it). `/profile` has a new **Addresses** tab: see all saved addresses, **Make default**, **Delete** (with confirmation). Max **5** per customer (enforced by the database as well); guests see a "Sign in" hint. Data lives in a new `saved_addresses` table (`saved-addresses.sql`, also appended to `supabase/schema.sql`) with row-level security so a customer only ever sees and changes their own rows — **the SQL has been run on the live database** (2026-10-20); the site still works without the table (the list is just empty). Code: `lib/addresses.ts`, `lib/addresses-store.ts` (loaded/cleared from `AuthListener` like the wishlist), `app/checkout/page.tsx`, `app/profile/page.tsx`. Not done: editing a saved address in place (save a new one and delete the old), a guest/device-only save, and saving the email.
- [x] Cart-badge hydration mismatch and checkout step-transition/padding bugs found while testing this branch end-to-end — fixed (not originally part of the review, surfaced during manual testing).
- [x] (Done: test keys are on Vercel since 2026-10-26; live keys wait for the cutover.) **Before this can actually run:** `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` need to be real values in `.env.local`/Vercel — test-mode keys (available immediately from the Razorpay dashboard, no approval needed) are enough to test the whole flow now; live keys need Bharani's GST/PAN account verification to go live for real. Same Razorpay account as the existing sangitshreeprakashan.com site — generating test keys doesn't touch anything live there.
- [~] (Partly done 2026-10-26: successful payment saved an order, failed attempt made none. Cancelled-payment, replay and tamper attempts still open; see "Before launch".) End-to-end test once test-mode keys exist: pay with Razorpay's documented test card/UPI, confirm the order actually saves, then deliberately fail/cancel a payment and confirm no order is created — **and specifically try to replay a payment or tamper with the cart to confirm the new amount-tie/replay-block protections actually hold**
- [x] ~~Blocked on PRs #9 and #10 merging first~~ — done, all PRs #8–#17 are merged to master

### Book content
- [ ] Final copy for descriptions, table of contents, author bios
- [~] Book detail pages — richer layout: TOC, edition, ISBN, pages, year and author note **done** (#28, shown when filled in); sample pages not built
- [x] ~~Prerender book detail pages~~ — done in #20 (see Catalog management above)

### Founder timeline
- [ ] Real photos and refined content (mobile scroll fix already done, PR #4)

### Notifications — remaining before this is fully live end-to-end
> **On hold** (as of this session) — pausing further work here to study the domain situation before touching DNS, since `sangitshreeprakashan.com` already has an existing website live on it. The code is complete; a PR for `feature/order-notifications` was opened against `master` as PR #12 this session — real email delivery is still parked until the domain question is resolved, but that's separate from merging the code.
- [ ] **Re-verify `sangitshreeprakashan.com` on Resend** — **blocked:** adding the domain shows "in use by another Resend team — verifying will transfer it and revoke their access"; don't claim it until Bharani confirms who owns that other team. Currently shows unverified, so no customer email actually sends despite the code path being correct. Needs whoever owns the domain's DNS (Bharani). Email-sending DNS records (TXT/CNAME for SPF+DKIM) don't conflict with whatever's already routing the existing website — but confirm what's already in the domain's DNS before adding anything, in case there's an existing SPF record that needs merging rather than overwriting.
- [ ] WhatsApp order-notification sends are still skipped for real customers — needs the real number's `WHATSAPP_PHONE_NUMBER_ID` + `WHATSAPP_TOKEN` (Meta Cloud API business verification, 2–4 weeks). Customer OTP delivery via WhatsApp is separately code-complete (see above) and shares the same credentials/verification.
  - **Test-number progress:** a Meta Developer app ("Sangit Shree Prakashan", WhatsApp use case, unverified Business Portfolio) exists and the free built-in test number (+1 555-179-0517) delivered a `hello_world` template message to a verified test recipient — plumbing confirmed. `.env.local` has the test Phone Number ID + a temporary 24-hour token.
  - **Order-placed WhatsApp confirmed working end-to-end (SSP-378V6TO6):** a test order delivered the customer WhatsApp message to the verified test number. An earlier order (SSP-8PM7P92W) had failed with `401 / code 190` because the 24-hour temp token expired; fixed by switching `WHATSAPP_TOKEN` to a never-expiring System User token (system user with the app assigned under Manage app + the test WhatsApp account, token generated with `whatsapp_business_messaging` + `whatsapp_business_management`, expiry Never).
  - **Shipped and delivered WhatsApp messages also confirmed working** (order SSP-378V6TO6 marked shipped, then delivered, from the admin panel) — WhatsApp side succeeded for both; the only error logged on each is the unverified Resend domain (email).
  - Fixed: a failing WhatsApp number no longer stops the remaining recipients of the same rule (per-number try/catch in `lib/notifications-sender.ts`; errors from all failed numbers are joined in the log).
  - Fixed: when the admin session cookie expires, any 401 from `/api/admin/*` now returns the admin to the login form ("Your session expired") instead of showing "Database error: Not authenticated" (`app/admin/layout.tsx`).
  - **Order-placed rules cleaned up (live DB, not in code):** the admin rule "Order Placed (WhatsApp)" now goes only to the admin number (`+917408452828`) — the customer was removed from it so they only get "Order Confirmation (Customer)". The old admin rule "Order Placed (Email)" was switched off (admin wants WhatsApp alerts only; it also duplicated the customer's email). Full flow (placed → shipped → delivered) verified end-to-end on the test number; the admin number itself can't receive until it's a verified Meta recipient or the real number is live.
  - **Open question:** expected delivery date is a flat order date + 7 days (`EXPECTED_DELIVERY_DAYS`, now in `app/api/checkout/verify/route.ts`) — no regional or holiday logic. Waiting for the shipping side to confirm the real figure.
  - **PR:** this branch (`feature/whatsapp-otp`) is PR #13, based on `feature/order-notifications` (#12) so it shows only the 4 new commits; PR #8 (`feature/customer-auth`) keeps the phone-login route and on-screen mock, WhatsApp delivery lives in #13.
  - **Test-number limit:** the admin-alert WhatsApp rule failed with `131030 Recipient phone number not in allowed list` — the test number only sends to up to 5 manually-verified recipients; add staff numbers under API Setup → recipient list to test those, or wait for the real number.
  - **Free-text order messages only deliver inside a 24-hour window** (the recipient must have messaged the test number first) — expected for the test number; real customers will need approved Utility templates for these.
  - **Authentication templates are blocked** on the unverified business ("does not have permission to create message template"; a Utility draft got through) — so OTP over WhatsApp waits on Business Verification, same as production.
- [x] ~~Fix: checkout never checked whether order-creation actually succeeded before showing the confirmation screen~~ — resolved as part of the Razorpay rewrite on `feature/razorpay-integration`: `app/checkout/page.tsx` now only shows the success screen after `POST /api/checkout/verify` returns `res.ok`, not optimistically
- [x] Sender address is now configurable via `RESEND_FROM_EMAIL` (defaults to `orders@sangitshreeprakashan.com`) so a verified subdomain can be used for testing without code changes. Subdomain `mail.sangitshreeprakashan.com` is added in Resend (Tokyo region) — **waiting on 3 DNS records** (TXT `resend._domainkey.mail`, CNAME `rsend.mail`, CNAME `send.mail`) from whoever controls the domain's DNS. The domain is registered at GoDaddy but its nameservers point to `dns-parking.com`, and neither the GoDaddy nor the Hostinger account we tried holds it — ask Bharani which login does.
- [x] Phone-login OTP validity raised from 5 to 15 minutes (`OTP_TTL_MS` in `send-otp/route.ts`); no WhatsApp cost impact.
- [x] Fixed navbar cart badge not updating when items are added from other components (`components/Navbar.tsx`, Zustand selector now derives the count instead of selecting the getter).
- [ ] Open question flagged in the story doc but intentionally not built: an OTP step on delivery confirmation ("need to confirm" per the original spec) — needs a product decision first

---

## Security & maintenance

> Not tied to a phase.

- [x] **Patch the Next.js CVE** — done: upgraded to Next 15.5.28 / React 19 in #30 (2026-10-24), `npm audit` critical 1 → 0; what's left is build tooling only (see "Next.js security patches" above). History: first Next 14.2.21 → 14.2.35 (the last 14.x release) plus `npm audit fix` for `ws`, `uuid`/`svix`/`resend`, `brace-expansion`, `source-map-js` etc.; `npm audit` went from 21 findings (1 critical) to 12. **What's left can't be fixed on 14.x:** the remaining `next` advisories (some only matter for features this site doesn't use — i18n Pages Router, custom servers, Windows hosting, AVIF image optimization) need Next 15/16, and the dev-only toolchain findings (`tailwindcss`, `eslint-config-next`, `glob`, `braces`, `micromatch`) need Tailwind 4 / eslint-config-next 16. Upgrading past 14.x changes the `params` API this codebase relies on, so it's a separate migration task. After pulling this, run `npm install` and restart the dev server.
- [x] ~~Rotate or remove the hardcoded admin password~~ — done. `ADMIN_PASSWORD` is now a server-only env var, never committed; the old `ssp@admin` value documented in `CLAUDE.md`/`HANDOVER.md` is stale and no longer the real password.
- [x] ~~Lock down `orders`/`order_items` RLS~~ — done (see Security hardening above).
- [x] ~~Phone-login OTP leaked to anyone who asked for it~~ — done, see Security hardening above.
- [x] **Tighten `notification_rules`/`notification_logs` RLS** — code done, **live-database step run 2026-11-05.** Both tables were open to the public anon key (anyone could rewrite recipients/templates or read logs). Now: new `app/api/admin/notifications` route (GET/POST/PATCH/DELETE, admin-cookie gated, field-whitelisted); the admin Notifications page uses it instead of the browser Supabase client; `lib/notifications-sender.ts` and `app/api/notifications/test` use the service-role client; and `/api/notifications/test` — which sent real emails/WhatsApp to a rule's recipients with **no login check at all** — now requires the admin session. `schema.sql` no longer creates the anon policies.
  - **Done 2026-11-05:** ran `drop policy if exists "anon_all_notification_rules" on notification_rules; drop policy if exists "anon_all_notification_logs" on notification_logs;` in the Supabase SQL editor. Verified afterwards: the public anon key reads 0 rows from both tables and cannot write; the service-role key still reads them.
  - Also fixed: the daily/weekly digest cron routes read `orders` with the anon key, which `orders` RLS blocks, so every digest would have reported 0 orders. They now use `getSupabaseAdmin()` and return a 500 (instead of sending a false "0 orders" digest) if the query fails. No digest rules exist in the live DB yet, so nothing was being sent; tested both routes locally (200, sent 0).
  - **Heads-up:** `CRON_SECRET` is optional and unset locally — when unset, `/api/cron/*` is callable by anyone. Set it in Vercel (Production) so only Vercel Cron can trigger digests.
- [x] **Repo hygiene: scratch folders** (noted 2026-10-15) — done: line endings in PR #16 (`.gitattributes`), scratch folders git-ignored in #29. Original notes:
  - ~~**~25 files show as modified though their content is unchanged**~~ **Done (PR #16, `.gitattributes` with LF).** Original note: ~25 files showed as modified (e.g. `.eslintrc.json`, `README.md`, `.gitignore`, `tailwind.config.ts`, `tsconfig.json`, `vercel.json`, `components/Footer.tsx`'s untouched siblings, `components/AuthListener.tsx`…) — Windows saved them with CRLF line endings while the repo stores LF, so git flags every line. Fix once, in its own small commit: add a `.gitattributes` with `* text=auto eol=lf` (and/or `git config core.autocrlf input`), run `git add --renormalize .`, and review that the commit only touches line endings. Until then, **always stage files by name — never `git add -A` / `git add .`**.
  - **Untracked scratch folders/files sit in the project root:** `.claude/`, `.cleanup-scratch/`, `.old-docs-removed/`, `.next.stale.*`, `audit-report.txt`, `outputs/`. Decide for each whether to delete it or add it to `.gitignore` (`.next.stale.*` and `.cleanup-scratch/` are safe to ignore/delete; check `.claude/` before deleting — it holds this tool's `launch.json`).
- [~] **QA walkthrough (public side, run in the browser pane; logged-in parts still need a manual pass)**
  - Passed: homepage, `/books` (36 books, search narrows correctly), book detail, add to cart + navbar badge, checkout page + empty-form blocking, `/contact`, `/about`, `/sitemap.xml`, 404 page; no horizontal scroll at 375px on home/books/detail/checkout/contact.
  - **Fixed:** the cart drawer's open/closed state was saved to localStorage along with the cart, so leaving with the drawer open made it reopen over the next page (it covered the checkout form). `lib/cart-store.ts` now persists only `items` and ignores any old saved `isOpen`.
  - **Not fixed — found on this branch's checkout (will conflict with the Razorpay rewrite in PR #11, so do it there):** shipping form only checks "not empty" (+ a 6-char limit on PIN). A 5-digit phone or 2-digit PIN code is accepted, which means unreachable orders and failed WhatsApp sends. Needs phone (10-digit Indian mobile) and PIN (6 digits) validation, ideally server-side too.
  - **Manual, done by hand 2026-10-15:** admin Notifications page behind `/api/admin/notifications` — rules and log load, toggle persists across refresh, create + delete a rule, send-test all work.
  - Admin Orders and Users pages also checked by hand 2026-10-15 — both load fine.
  - **REMINDER — still to do by hand (postponed by the owner):** customer side with a login — Google/phone sign-in, `/profile` details, Orders tab, Wishlist (heart on a book, shows on `/profile`, remove), sign out.
- [x] **Abuse limits** (branch `feature/abuse-limits`, merged as #23; covers the "Abuse limits" item under Launch readiness): `lib/rate-limit.ts` counts attempts in a new `rate_limit_hits` table (`rate-limits.sql`, also appended to `supabase/schema.sql`; RLS on with no policies, so only the server can use it). **Admin login:** 5 wrong passwords per IP per 15 minutes, then 429 with `Retry-After` (only failures count, a correct password is never slowed down, but a locked-out IP must wait the 15 minutes even with the right password). **Sending a login code** (each is a paid WhatsApp message): 10 per IP per hour and 5 per phone number per hour, counted after the existing 30 s cooldown. **Checking a code:** 20 attempts per IP per 15 minutes, on top of the existing 5 guesses per code. Falls back to a per-instance in-memory counter (with a one-time console warning) if the table is missing, so the site never breaks because of it, but that fallback is weaker because serverless instances don't share memory. IP comes from `x-real-ip` / `x-forwarded-for` as set by Vercel.
  - ~~Run `rate-limits.sql` once in the Supabase SQL editor~~ — done (table exists on the live database, checked 2026-10-24).
  - **Not covered:** signup is only reachable through the OTP routes above, so it is covered; `create-order` and the other public routes have no limits; there is no per-account lockout, and a determined attacker rotating IPs can still try the shared admin password (the real fix is per-person admin accounts, see Phase 2).

---

## Phase 2 — Admin (make it fully operational)

> Goal: admin can manage catalog, see real orders, send real notifications, log in securely.
> Depends on: Phase 1 complete.

### Accounts to create first
- [ ] Meta Business account + WhatsApp Cloud API — start immediately, verification takes 2–4 weeks. Gates three things once approved: order-lifecycle WhatsApp notifications, customer OTP delivery (see Notifications above), and an Authentication-category message template (separate approval from the account itself — see `.env.example`'s WhatsApp OTP section)
- [ ] Admin users-page OTP mock — provider decided (2026-10-15): reuse the Meta WhatsApp setup above (SMS/MSG91/Twilio is dropped). Still a mock until Business Verification + an approved Authentication template exist; then wire it to `lib/whatsapp-otp.ts` like the customer flow. Not covered by the customer-flow WhatsApp OTP work.

### Auth
- [x] Admin login is no longer a client-side-only localStorage flag — it's a real password check server-side plus a signed httpOnly session cookie. Still a single shared password though, not per-person accounts.
- [ ] NextAuth.js with Google OAuth — replace the shared-password admin login with real per-person accounts
- [ ] Role-based access — staff sees orders only, admin sees everything

### Catalog management
- [x] ~~Edit existing book / create new book from admin panel / create and edit bundles / migrate to Supabase `books` table~~ — done, see Catalog management above and `/admin/books`.
- [x] ~~Upload book cover to Supabase Storage~~ — done, see Catalog management above and `/admin/books`.

### Orders
- [x] ~~Order status change triggers notification email to customer~~ — done, see Order-lifecycle notifications above.
- [ ] Manually create an order from admin (for phone/walk-in orders)

### Notifications
- [x] ~~Real email via Resend — wire existing templates to actual sends~~ — wired; blocked on the Resend domain re-verification, not on code.
- [x] ~~Real OTP for the customer phone-login flow~~ — code-complete via WhatsApp (`lib/whatsapp-otp.ts`, this branch). Blocked on Meta verification + approved template, not code.
- [ ] Real OTP for the admin users page — separate mock; will use WhatsApp (SMS dropped), once Meta verification and the Authentication template are in place
- [ ] Real WhatsApp via Meta Cloud API — code already calls it, just needs credentials
- [x] ~~Notification logs — history of what was sent, to whom, and status~~ — done, `notification_logs` table + admin UI.
- [x] ~~Notification rules stored in Supabase (not localStorage)~~ — done; the old `notifications-store.ts` Zustand store is no longer actually read from for rules.

### Users
- [ ] Real Google OAuth replaces the simulated sign-in flow
- [ ] Admin users stored in Supabase (not localStorage)

---

## Launch readiness — gaps not tracked anywhere before

> Found by comparing the site's routes/code against what a live Indian e-commerce store needs (checked in code on 2026-10-12; not a full audit, so more may turn up).

### Needed before real customers
- [x] **Legal pages — drafted 2026-10-15** (`/privacy`, `/terms`, `/shipping-returns`, shared `components/LegalPage.tsx`, linked from the footer, added to the sitemap). Policy choices made by the owner: returns only for damaged/wrong books; cancellation allowed before the order ships; free shipping, about 7 days. **Still to confirm with Bharani / get a professional review before launch:** the 7-day window to report a damaged/wrong book and the "refund in 5–7 working days" line (both my wording, not given by the owner); the Terms' governing law/courts (India, Kanpur); the data-sharing list in the Privacy Policy (Razorpay, Supabase, Resend, Meta/WhatsApp, Google, Vercel, courier); and that the footer's old tagline ("Publisher of Hindustani Classical Music Books · Kanpur, India") was replaced by the three legal links. The site is still on the mock payment on this branch, so the "Razorpay" wording becomes true when PR #11 merges.
- [x] ~~Forgot/reset password~~ — **not needed (added in error, corrected 2026-10-12):** customers sign in with phone + OTP or Google, never a password they could forget; the reset flow was already built and then removed for that reason (see Customer accounts above). Only revisit if email/password login is ever brought back.
- [~] **Domain cutover plan** (plan written in `CUTOVER-PLAN.md`; the switch itself is open) — `sangitshreeprakashan.com` already serves the old live website (and the existing site's email may depend on that DNS). Decide when/how the new site replaces it, how DNS changes without taking either down, and where each site's email keeps working.
- [ ] **Production environment on Vercel** — every secret set for Production + Preview + Development (Supabase URL/anon/service-role, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `WHATSAPP_*`, Razorpay keys, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `PHONE_AUTH_SECRET`, `CRON_SECRET`); then one real end-to-end test on the deployed URL.
- [ ] **Google sign-in branding** (corrected 2026-10-12 — this is not about Supabase emails: phone and Google accounts don't receive any Supabase sign-up email). The real issue is the Google security email "You shared some Google Account data with `<project>.supabase.co`", which shows Supabase's raw domain instead of the shop's name and could look suspicious to customers. Fix needs Supabase's paid Custom Domain feature (tracked earlier in this file); the Google Cloud OAuth consent screen's app name/logo should also be set to the shop's.

### Worth doing soon
- [~] **Cancellations, returns & refunds** — first step done 2026-10-15 on `feature/legal-pages`: `/profile` → Orders now shows "Return or report a problem" on delivered orders (only within 7 days of delivery, then a "window has ended" note) and "Cancel this order" on pending/confirmed orders; both open WhatsApp to the shop number with the order ID pre-typed, plus a link to `/shipping-returns`. Second step (branch `feature/order-returns`, stacked on `feature/legal-pages`): admins can mark a **delivered** order **Returned** in `/admin/orders` (the option is disabled for any other status, and the API rejects it too); that sets `returned_at` and, once, sends the customer "We've received your returned book" by **email and WhatsApp** through a new `order_returned` notification trigger + seeded rule `order-returned-customer` (also an admin-style template for hand-built rules). `order-returned-migration.sql` (widens the order-status and notification-trigger checks, adds `orders.returned_at`, inserts the rule) **has been run on the live database** — the `order-returned-customer` rule exists (checked 2026-10-24). Merged as PRs #14 and #15. Returned orders are still counted in the admin revenue totals (only `cancelled` is excluded) — decide whether a returned order should come out of revenue once refunds are handled. Like every WhatsApp message here, the free-text message only reaches a customer inside the 24-hour window until real approved templates exist. Still open: an actual in-site request form, an admin "cancel/refund" action, tracking of return requests before the book arrives, and Razorpay refunds.
- [x] **Stock / availability** — merged (#21, #25), see "Remaining work" above.
- [x] **Real analytics** — merged (#26), see "Remaining work" above.
- [~] **Error monitoring & backups** — merged (#24: log, Admin → System, backup download, restore script); push alerts still need the email/WhatsApp setup. See "Remaining work" above.
- [x] **Abuse limits** — merged (#23), see "Remaining work" above.
- [x] **GST — resolved:** Bharani/owner confirmed there is no GST on books, so the existing "Bill of Supply" format on `feature/admin-invoice-printing` (PR #10) is the right one; nothing to add.
- [~] **Invoice numbering must start at 1 for the real site** (decided 2026-10-12). Done in code: `supabase/schema.sql` and `invoice-number-column.sql` both say `start with 1` now. Still to do before launch: numbers are assigned lazily on the first admin print, so every test invoice printed so far has consumed a number — **before launch**, once the test orders are cleared, run `alter sequence orders_invoice_number_seq restart with 1; update orders set invoice_number = null;` (or start from a clean production database). Invoice numbers should stay gap-free and in order once real invoices begin — confirm with the accountant whether they want one running series or a fresh series each financial year.
- [x] ~~Checkout validation~~ — done, see Payments above (phone and PIN format, then the official PIN directory check).
- [x] **Set `CRON_SECRET`** in Vercel so only Vercel Cron can call `/api/cron/*`. Done 2026-12 (checked 2026-12-14).
