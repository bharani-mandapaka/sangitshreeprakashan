-- ============================================================
-- Order cancelled: run ONCE in the Supabase SQL Editor on the live database
-- (Dashboard -> SQL Editor -> New query). Safe to re-run.
-- Adds the "order_cancelled" notification trigger and a customer notification rule.
-- The rule is created SWITCHED OFF: read the wording in Admin -> Notifications,
-- then switch it on when you are happy with it. Nothing is sent until you do.
-- Run this BEFORE (or right after) deploying the code; the code works without it
-- (it just finds no rule to send).
-- ============================================================

alter table notification_rules drop constraint if exists notification_rules_trigger_check;
alter table notification_rules add constraint notification_rules_trigger_check
  check (trigger in ('order_placed','order_shipped','order_delivered','order_returned','order_cancelled','daily_digest','weekly_digest','cart_abandoned','critical_error'));

insert into notification_rules (id, name, description, trigger, channel, recipients, subject, body, whatsapp_numbers, whatsapp_message, active, audience)
values (
  'order-cancelled-customer',
  'Order Cancelled (Customer)',
  'Sent to the customer when an admin marks their order as cancelled.',
  'order_cancelled',
  'both',
  array['{{customer_email}}'],
  'Your Order Has Been Cancelled — {{order_id}} | Sangit Shree Prakashan',
  E'Dear {{customer_name}},\n\nYour order {{order_id}} with Sangit Shree Prakashan has been cancelled.\n\nCancelled order\n---------------\n{{items_list}}\n\nOrder total : {{order_total}}\nCancelled on: {{cancelled_at}}\n\nIf you paid online, the full amount will be refunded to your original payment method. Refunds usually appear within 5-7 working days.\n\nIf you did not ask us to cancel this order, or you have any questions, please contact us at {{support_phone}} or {{support_email}} and we will help right away.\n\nWarm regards,\nSangit Shree Prakashan',
  array['{{customer_phone}}'],
  E'*Your order has been cancelled* ❌\n\n*Order ID:* {{order_id}}\n*Total:* {{order_total}}\n\nIf you paid online, your full refund goes back to the original payment method within 5-7 working days.\n\nQuestions? Write to us at {{support_email}} or call {{support_phone}}.',
  false,
  'customer'
)
on conflict (id) do nothing;
