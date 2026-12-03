-- ============================================================
-- Delivery wording: run ONCE in the Supabase SQL Editor on the live database
-- (Dashboard -> SQL Editor -> New query). Safe to re-run.
-- The order-placed email used to say "reach you by <a date>". It now says a range ("within 3-7 days of
-- dispatch"), so the sentence must not start with "by". Run this when the code is deployed; until
-- then the email reads "reach you by within 3-7 days of dispatch", which is clumsy but not wrong.
-- ============================================================

update notification_rules
set body = replace(body, 'reach you by {{expected_delivery_date}}', 'reach you {{expected_delivery_date}}')
where id = 'order-placed-customer';

-- Check: should show "reach you {{expected_delivery_date}}"
select id, substring(body from 'We expect your order to reach you[^.]*\.') as sentence
from notification_rules
where id = 'order-placed-customer';
