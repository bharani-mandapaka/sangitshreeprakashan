import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { isAdminRequest } from '@/lib/admin-auth';
import { fireNotifications } from '@/lib/notifications-sender';
import { CONTACT, formatPrice } from '@/lib/utils';
import { logError } from '@/lib/error-log';

const ALL_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'returned', 'cancelled'];

// Admin reads/writes go through here instead of the anon-key client directly,
// because orders/order_items SELECT is scoped to `auth.uid() = user_id` (see
// supabase/schema.sql) and insert/update no longer have permissive anon
// policies either — the admin panel has no Supabase Auth session of its own
// (it uses the separate signed-cookie admin session, see lib/admin-auth.ts),
// so this route uses the server-only service-role key, which bypasses RLS.
//
// Every handler below checks isAdminRequest() first — without that, this
// route would let anyone with the URL read or rewrite every customer's
// orders using the service-role key with no auth at all.
export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
  }

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ orders: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load orders.' },
      { status: 500 },
    );
  }
}

function itemsListFrom(items: { title_english: string; qty: number; price: number }[]): string {
  return items
    .map((i) => `• ${i.title_english} × ${i.qty}  —  ₹${(i.price * i.qty).toLocaleString('en-IN')}`)
    .join('\n');
}

// Status updates (the order-detail dropdown in app/admin/orders/page.tsx)
// used to go straight to Supabase with the anon key, which required
// `update_orders using (true)` with no `with check` — meaning anyone with the
// anon key could rewrite ANY column of ANY order, including reassigning
// user_id to themselves and then reading it back through the SELECT policy.
// That policy is now dropped entirely; only this route (service-role,
// admin-gated) can update an order.
//
// This also fires the order_shipped/order_delivered/order_returned/order_cancelled customer
// notifications (see supabase/schema.sql for the seeded rules) — but only the
// first time an order transitions into that status. shipped_at/delivered_at/returned_at start null and
// only ever get set once, which both supplies the "date & time" shown to the
// customer and guards against re-sending if the status is later toggled
// around (the "no duplicate notifications" requirement from the story doc).
export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = body?.id;
  const status = body?.status;
  const trackingId = typeof body?.trackingId === 'string' ? body.trackingId.trim() : '';
  const courierService = typeof body?.courierService === 'string' ? body.courierService.trim() : '';

  if (typeof id !== 'string' || typeof status !== 'string' || !ALL_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'A valid order id and status are required.' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();

  const { data: existing, error: fetchError } = await admin
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json({ error: fetchError?.message ?? 'Order not found.' }, { status: 404 });
  }

  const firstShip = status === 'shipped' && !existing.shipped_at;
  const firstDeliver = status === 'delivered' && !existing.delivered_at;
  const firstReturn = status === 'returned' && !existing.returned_at;
  // There is no cancelled_at column: the message goes out when the status moves INTO cancelled,
  // so saving "cancelled" again on an already-cancelled order sends nothing.
  const firstCancel = status === 'cancelled' && existing.status !== 'cancelled';

  // A book can only come back after it was delivered.
  if (status === 'returned' && existing.status !== 'delivered' && existing.status !== 'returned') {
    return NextResponse.json(
      { error: 'Only a delivered order can be marked as returned.' },
      { status: 400 },
    );
  }

  if (firstShip && (!trackingId || !courierService)) {
    return NextResponse.json(
      { error: 'Tracking ID and courier service are required to mark an order as shipped.' },
      { status: 400 },
    );
  }

  const patch: Record<string, unknown> = { status };
  if (firstShip) {
    patch.shipped_at = new Date().toISOString();
    patch.tracking_id = trackingId;
    patch.courier_service = courierService;
  } else if (status === 'shipped' && (trackingId || courierService)) {
    // Already shipped once — allow correcting tracking info without treating
    // it as a brand-new shipment (no re-notification).
    if (trackingId) patch.tracking_id = trackingId;
    if (courierService) patch.courier_service = courierService;
  }
  if (firstDeliver) {
    patch.delivered_at = new Date().toISOString();
  }
  if (firstReturn) {
    patch.returned_at = new Date().toISOString();
  }

  const { error: updateError } = await admin.from('orders').update(patch).eq('id', id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  // ── Send the relevant customer notification, only on first transition ─────
  // Each send is awaited: on Vercel a function can be frozen as soon as it has replied, so a send
  // that is merely started (not awaited) can be cut off, leaving the email unsent or its log unwritten.
  const notifyError = (err: unknown) => logError('admin/orders PATCH', err, {
    severity: 'warning',
    details: { orderId: id, note: 'Order status changed but the customer notification failed.' },
  });

  if (firstShip) {
    await fireNotifications('order_shipped', {
      order_id: id,
      customer_name: existing.customer_name,
      customer_email: existing.customer_email,
      customer_phone: existing.customer_phone,
      tracking_id: trackingId,
      courier_service: courierService,
    }).catch(notifyError);
  }

  if (firstDeliver) {
    const deliveredAtStr = new Date(patch.delivered_at as string).toLocaleString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    });
    await fireNotifications('order_delivered', {
      order_id: id,
      customer_name: existing.customer_name,
      customer_email: existing.customer_email,
      customer_phone: existing.customer_phone,
      items_list: itemsListFrom(existing.order_items ?? []),
      delivered_at: deliveredAtStr,
      support_email: CONTACT.email1,
      support_phone: CONTACT.phone1,
    }).catch(notifyError);
  }

  if (firstReturn) {
    const returnedAtStr = new Date(patch.returned_at as string).toLocaleString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    });
    await fireNotifications('order_returned', {
      order_id: id,
      customer_name: existing.customer_name,
      customer_email: existing.customer_email,
      customer_phone: existing.customer_phone,
      items_list: itemsListFrom(existing.order_items ?? []),
      returned_at: returnedAtStr,
      support_email: CONTACT.email1,
      support_phone: CONTACT.phone1,
    }).catch(notifyError);
  }

  if (firstCancel) {
    const cancelledAtStr = new Date().toLocaleString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata',
    });
    await fireNotifications('order_cancelled', {
      order_id: id,
      customer_name: existing.customer_name,
      customer_email: existing.customer_email,
      customer_phone: existing.customer_phone,
      items_list: itemsListFrom(existing.order_items ?? []),
      order_total: formatPrice(existing.subtotal),
      cancelled_at: cancelledAtStr,
      support_email: CONTACT.email1,
      support_phone: CONTACT.phone1,
    }).catch(notifyError);
  }

  return NextResponse.json({ success: true });
}
