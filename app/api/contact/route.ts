import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { CONTACT } from '@/lib/utils';
import { logError } from '@/lib/error-log';
import { getClientIp, limitAndRecord, tooManyRequests } from '@/lib/rate-limit';

// Receives the /contact form and emails it to the shop's inbox (reply-to is the sender, so
// "Reply" in Gmail answers the customer). Public on purpose, so it has: a hidden "website"
// field that real visitors never fill (bots do), field length limits, and 5 messages an hour
// per IP.

const SUBJECTS = ['Book Enquiry', 'Bulk / Institutional Order', 'Distributor / Reseller', 'Author / Publishing', 'Other'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clip = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 400 });
  }

  // Bots fill every field. Pretend it worked so they don't retry.
  if (clip(body.website, 200)) return NextResponse.json({ ok: true });

  const name = clip(body.name, 100);
  const email = clip(body.email, 200);
  const phone = clip(body.phone, 30);
  const subject = clip(body.subject, 60);
  const message = clip(body.message, 3000);

  if (!name) return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 });
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  if (!SUBJECTS.includes(subject)) return NextResponse.json({ error: 'Please choose a subject.' }, { status: 400 });
  if (message.length < 5) return NextResponse.json({ error: 'Please write a short message.' }, { status: 400 });

  const limit = await limitAndRecord(`contact:${getClientIp(req)}`, 5, 60 * 60 * 1000);
  if (limit.limited) return tooManyRequests('messages', limit.retryAfterSec);

  const fallback = `We couldn't send your message right now. Please WhatsApp or call us on ${CONTACT.phone1}.`;
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    await logError('contact', 'RESEND_API_KEY is not set, so contact-form messages cannot be emailed.', {
      severity: 'error',
    });
    return NextResponse.json({ error: fallback }, { status: 502 });
  }

  try {
    const { error } = await new Resend(key).emails.send({
      from: `Sangit Shree Prakashan <${process.env.RESEND_FROM_EMAIL || 'orders@sangitshreeprakashan.com'}>`,
      to: CONTACT.email1,
      replyTo: email,
      subject: `[Website] ${subject}: ${name}`,
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#222">
  <p><b>New message from the website contact form</b></p>
  <table style="border-collapse:collapse">
    <tr><td style="padding:2px 12px 2px 0;color:#666">Name</td><td>${esc(name)}</td></tr>
    <tr><td style="padding:2px 12px 2px 0;color:#666">Email</td><td>${esc(email)}</td></tr>
    <tr><td style="padding:2px 12px 2px 0;color:#666">Phone</td><td>${esc(phone) || '(not given)'}</td></tr>
    <tr><td style="padding:2px 12px 2px 0;color:#666">Subject</td><td>${esc(subject)}</td></tr>
  </table>
  <p style="white-space:pre-wrap;border-left:3px solid #ccc;padding-left:10px;margin-top:12px">${esc(message)}</p>
  <p style="color:#888">Press Reply to answer ${esc(name)} directly.</p>
</div>`,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    await logError('contact', `Contact-form email failed: ${err instanceof Error ? err.message : String(err)}`, {
      severity: 'error',
    });
    return NextResponse.json({ error: fallback }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
