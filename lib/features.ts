// On/off switches for features that are built but not ready for customers yet.
// NEXT_PUBLIC_* values are fixed when the site is built: change them in Vercel, then redeploy.

/**
 * Phone-number login (one-time code sent by WhatsApp). Off until the WhatsApp Business account is
 * approved by Meta and the code template works; while off, the login and sign-up pages show phone
 * login as "coming soon" and the send-code API refuses. Customers can still use Google or check
 * out as a guest. Set NEXT_PUBLIC_PHONE_LOGIN_ENABLED=true to turn it on (also for local testing).
 */
export const PHONE_LOGIN_ENABLED = process.env.NEXT_PUBLIC_PHONE_LOGIN_ENABLED === 'true';
