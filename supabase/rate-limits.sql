-- =============================================================================
-- Per-visitor limits for the two server calls behind the worksheets (lib/rateLimit.js):
--   /api/word-meanings    60 lookups an hour per visitor (keyed by a hash of the IP)
--   /api/teacher-pack/pdf 30 PDFs an hour per teacher (keyed by user id)
-- Printing and shuffling happen in the browser and are never limited.
-- Run once in the Supabase SQL Editor. Safe to run again.
-- Only the server (service key) can use it; visitors and teachers have no access.
-- =============================================================================

create table if not exists public.api_rate_limits (
  key          text        not null,   -- e.g. 'meanings:<sha256 of IP>' or 'pdf:<user id>'
  window_start timestamptz not null,   -- start of the fixed window
  hits         integer     not null default 0,
  primary key (key, window_start)
);

alter table public.api_rate_limits enable row level security;
-- No policies: anon and authenticated can't read or write it.
revoke all on public.api_rate_limits from public, anon, authenticated;

-- Count one hit for p_key and say whether it's still within p_max per p_window_seconds.
create or replace function public.api_rate_limit_hit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  insert into public.api_rate_limits as r (key, window_start, hits)
  values (p_key, v_window, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into v_hits;

  -- Tidy up: this key's older windows now, everyone's day-old rows now and then.
  delete from public.api_rate_limits where key = p_key and window_start < v_window;
  if random() < 0.01 then
    delete from public.api_rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_max;
end;
$$;

revoke all on function public.api_rate_limit_hit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.api_rate_limit_hit(text, integer, integer) to service_role;
