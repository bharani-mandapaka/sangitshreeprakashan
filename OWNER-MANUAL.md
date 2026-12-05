# Owner's manual

How to run the shop day to day, and what to do when something goes wrong. Written for the owner and
staff, not for developers. Technical details live in `CLAUDE.md` and `BACKUP-AND-RESTORE.md`.

- **The shop:** https://sangit-shree-prakashan.vercel.app (moves to https://sangitshreeprakashan.com at the domain switch)
- **The admin panel:** add `/admin` to the shop address and sign in with the admin password.

> A few parts described here arrive with pull requests that were still open when this was written
> (Dec 2026): the **Download Invoice** button after payment, the **"3–7 days"** delivery wording, and
> the **weekly backup email**. Until they are merged, those parts are not on the live site yet.

---

## 1. Every day (10 minutes)

1. Open **Admin → Orders**. New paid orders arrive as **confirmed**.
2. Pack and ship within **2 days** (that is what the site promises).
3. When a parcel leaves, set the order to **Shipped** and type the **tracking ID** and **courier**.
4. When it arrives, set it to **Delivered**.
5. Glance at **Admin → System**. If there is a red **critical** entry, see section 8.

Every Monday at about 7:30 AM you also get a **backup email** (section 9). A **daily summary** (yesterday's
orders and sales, ~7:30 AM) and a **weekly summary** (Mondays) can be sent too, but only once a summary
rule exists in Admin → Notifications: **none is set up yet** (see section 6).

## 2. Orders: what each status means

| Status | Meaning | What happens automatically |
|---|---|---|
| **Confirmed** | Paid and saved | The customer got an order confirmation |
| **Shipped** | The parcel has left | The customer gets a "shipped" message with the tracking ID, **once** |
| **Delivered** | It arrived | The customer gets a "delivered" message, **once** |
| **Returned** | The book came back **and you refunded it** | The customer gets a "return received" message; the order **stops counting as sales** |
| **Cancelled** | Cancelled before shipping | A confirmation box reminds you to **refund by hand**; the customer gets a "cancelled" message if that rule is switched on; it never counts as sales |

Rules worth knowing:
- Each message goes out **only the first time** an order reaches that status. Changing a status back
  and forth does not send it again.
- **Returned** can only be chosen for a **Delivered** order.
- **Returned vs replacement:** if you **refund** a returned book, mark the order **Returned**. If you
  send a **replacement** instead, leave the order as **Delivered**, so it still counts as a sale.
- The Orders page shows the total sales, and returned & refunded orders separately ("not counted").
- **Export CSV** downloads the orders list (for accounts or a spreadsheet).

## 3. Refunds (always by hand)

The site never refunds on its own, and cancelling an order does **not** put copies back in stock.

1. Set the order to **Cancelled** (or **Returned**, if the book came back) in the admin panel.
2. Open the **Razorpay dashboard** (Live mode) → **Transactions → Payments** → find the payment
   (search by amount, date, or the customer's phone/email) → **Refund** → full amount.
3. The money goes back to the customer's original payment method. The site promises it within
   **5–7 working days**.
4. If the book had a copy count, add the copy back in **Admin → Catalog**.

Never regenerate the Razorpay **live** keys: the old website uses the same keys.

## 4. Invoices

- **Print one:** Admin → Orders → **Print Invoice** on the order. It opens a Bill of Supply; use the
  browser's Print (or "Save as PDF").
- **Print many:** tick the orders, then **Print Selected**.
- **Numbers** start at 1 and are given the first time an invoice is opened (by you or the customer).
- **Customers** can download their own invoice from **Profile → Orders**, and right after paying from
  the **Download Invoice** button on the confirmation screen (a private link that works for 90 days,
  guests included).

## 5. Books (Admin → Catalog)

- **Add or edit a book:** title (English and Hindi), price, category, level, language, authors,
  description, cover image (upload button), and optional details (ISBN, edition, pages, year, table of
  contents, about the author).
- **Copies left:** leave it **empty** to not count copies; type a number to count them. At **0** the
  book shows **Out of stock** and can't be bought. Each paid order takes copies off automatically.
- **Look inside:** add up to **8 sample page images**.
- **Featured** books appear on the home page.
- Changes show on the site straight away.

## 6. Messages to customers and to you (Admin → Notifications)

- Each card is a **rule**: when it fires (new order, shipped, delivered, returned, cancelled, daily or
  weekly summary, critical error), how (email, WhatsApp or both) and to whom.
- **▶ / pause** switches a rule on or off. **Edit Templates** changes the wording and recipients.
  **Send Test** sends a "[TEST]" copy so you can see it.
- Phone numbers must include the country code: **+91XXXXXXXXXX**.
- The **Notification Log** at the bottom shows the latest sends and any errors.
- **Summaries:** to receive the daily or weekly summary, add a rule (e.g. type "daily summary to my email"
  in **Describe what you want**, or create one by hand) with trigger *Daily* or *Weekly* and your
  email/WhatsApp. None exists yet.
- **Limits for now:**
  - **Email** reaches only the shop's own address (`sangitshreeprakashan@gmail.com`) until the shop's
    domain is verified on the email service. Customers' emails don't arrive yet.
  - **WhatsApp** reaches only a few approved test numbers until Meta approves the business. Customers
    don't get WhatsApp messages yet.
- **Phone-number login** is shown as **"coming soon"** for the same reason. Customers use **Continue
  with Google**, or check out as a guest. (It is switched on later with one setting:
  `NEXT_PUBLIC_PHONE_LOGIN_ENABLED=true` in Vercel, then redeploy.)

## 7. Alerts you may receive, and what they mean

| Alert | Means | Do |
|---|---|---|
| **New order** (WhatsApp) | A customer paid | Pack it |
| **Critical error** (email + WhatsApp) | Something needs help now, usually a customer **paid but the order was not saved**, or the weekly backup failed | See section 8 |
| **Weekly backup**, Monday ~7:30 AM | A file `ssp-backup-<date>.json.gz` and how full the free plans are | Keep the email; see section 9 |
| **Daily / weekly summary**, ~7:30 AM | Orders and sales (only once a summary rule is set up) | Read |
| Backup email subject starts **[Needs attention]** | The free database or file storage is over 80% full | Tell the developer |

## 8. When something goes wrong

**A customer paid but has no order (critical alert)**
1. Admin → **System**: the red entry shows the customer's name, phone, email, books and the payment id.
2. Check that payment in the Razorpay dashboard.
3. There is no "create order" button yet: ask the developer to add the order by hand, or refund the
   customer. Then mark the error **resolved** in Admin → System.

**A customer says they got no email or WhatsApp**
- Check the **Notification Log** (Admin → Notifications). Remember the limits in section 6: until the
  domain and Meta are sorted, customers don't receive email or WhatsApp. Reply to them yourself.

**The payment window shows an error, or nobody can pay**
- Note the exact message and tell the developer. "Authentication failed" means the Razorpay keys in
  Vercel are wrong or missing.

**The site doesn't open, or shows no books**
- The database is on a free plan that **pauses after a week without activity**. Open the Supabase
  dashboard; if the project says paused, choose **Restore**. Then tell the developer.
- If it's the hosting (Vercel), tell the developer; the code is safe on GitHub and can be redeployed.

**No backup email on a Monday**
- Look in Admin → System for a critical "weekly-backup" error, and tell the developer. Meanwhile take a
  backup by hand (section 9).

**A price or stock count is wrong**
- Fix it in Admin → Catalog; the site updates straight away.

## 9. Backups

- **Automatic:** every Monday's backup email (keep that mailbox on two-step login; it contains
  customers' names, phones and addresses; delete copies older than a few weeks).
- **By hand:** Admin → **System** → **Download backup**, before anything risky.
- **Restoring** is a developer job: see `BACKUP-AND-RESTORE.md`.

## 10. Who holds which account

| Account | Used for | Held by |
|---|---|---|
| GoDaddy | Owning the domain name | Owner |
| Hostinger | The old website and the domain's DNS settings | The old website's developer (to be sorted) |
| Razorpay | Payments and refunds | Owner |
| Vercel | Hosting the new site | Bharani |
| GitHub | The code | Bharani |
| Supabase | The database | (check: whoever created the project) |
| Resend | Sending emails | `sangitshreeprakashan@gmail.com` |
| Meta / WhatsApp | WhatsApp messages | Owner (verification pending) |

Keep every password in a password manager, turn on two-step login wherever offered, and never paste a
key or password into a chat.

## 11. Never do these

- Regenerate the Razorpay **live** keys.
- Run SQL in Supabase that you were not given for a specific reason.
- Delete orders (cancel them instead; the history matters for accounts).
- Mark an order **Returned** when you sent a replacement (it would drop out of sales).
