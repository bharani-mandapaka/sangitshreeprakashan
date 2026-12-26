-- Returns are replaced free of cost (no refund), so the "book received" message must not offer one.
-- Run ONCE in the Supabase SQL Editor. Safe to re-run.
update notification_rules
set body = replace(body, 'your replacement or refund', 'your replacement'),
    whatsapp_message = replace(whatsapp_message, 'your replacement or refund', 'your replacement')
where id = 'order-returned-customer';

-- Check: both columns should say "your replacement", with no "refund".
select id, body, whatsapp_message from notification_rules where id = 'order-returned-customer';
