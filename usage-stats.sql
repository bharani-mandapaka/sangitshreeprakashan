-- Optional: lets the weekly backup email show the real database size (and warn near the free 500 MB).
-- Run ONCE in the Supabase SQL editor (Dashboard -> SQL Editor -> New query). Safe to re-run.
-- Only the server-side service key can call it; the public (anon) key and signed-in customers cannot.

create or replace function get_db_size_bytes()
returns bigint
language sql
security definer
set search_path = public
as $$ select pg_database_size(current_database()); $$;

revoke all on function get_db_size_bytes() from public, anon, authenticated;
grant execute on function get_db_size_bytes() to service_role;
