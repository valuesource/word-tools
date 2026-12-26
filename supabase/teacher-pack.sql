-- =============================================================================
-- WordUnscramblr Teacher Pack — Supabase setup. Run once in the Supabase SQL Editor.
-- Safe to run again: everything is "if not exists" or replaced.
--
-- teacher_pack_members  one row per teacher who has ever paid. Written ONLY by the
--                       Stripe webhook (/api/stripe-webhook) with the service key.
--                       Teachers can read their own row and nothing else.
-- teacher_word_lists    saved word lists. Teachers read and delete their own; they can
--                       save (insert/update) only while their Teacher Pack is on, and
--                       up to 200 lists.
-- =============================================================================

create table if not exists public.teacher_pack_members (
  user_id                uuid        primary key references auth.users (id) on delete cascade,
  stripe_customer_id     text        unique,
  stripe_subscription_id text,
  status                 text        not null,              -- Stripe subscription status
  current_period_end     timestamptz,
  cancel_at_period_end   boolean     not null default false,
  updated_at             timestamptz not null default now()
);

alter table public.teacher_pack_members enable row level security;

drop policy if exists "members read own row" on public.teacher_pack_members;
create policy "members read own row"
  on public.teacher_pack_members for select
  to authenticated
  using (user_id = auth.uid());

-- No insert/update/delete policies: only the service key (the webhook) can change membership.
revoke all on public.teacher_pack_members from anon;
revoke insert, update, delete on public.teacher_pack_members from authenticated;
grant select on public.teacher_pack_members to authenticated;

-- Is this teacher's pack on? Same rule as isActiveMembership() in lib/teacherPack/config.js.
create or replace function public.teacher_pack_is_active(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.teacher_pack_members m
    where m.user_id = uid
      and uid = auth.uid()          -- a teacher can only ask about themselves
      and m.status in ('active', 'trialing', 'past_due')
      and (m.current_period_end is null or m.current_period_end > now())
  );
$$;

-- Supabase grants execute to anon directly, so revoking from public alone is not enough.
revoke all on function public.teacher_pack_is_active(uuid) from public, anon;
grant execute on function public.teacher_pack_is_active(uuid) to authenticated;

-- ---------------------------------------------------------------------------

create table if not exists public.teacher_word_lists (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  name       text        not null check (char_length(name) between 1 and 80),
  words      text        not null check (char_length(words) between 1 and 4000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name)
);

create index if not exists teacher_word_lists_user_idx on public.teacher_word_lists (user_id, updated_at desc);

alter table public.teacher_word_lists enable row level security;

drop policy if exists "lists - read own" on public.teacher_word_lists;
create policy "lists - read own"
  on public.teacher_word_lists for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "lists - delete own" on public.teacher_word_lists;
create policy "lists - delete own"
  on public.teacher_word_lists for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "lists - save while member" on public.teacher_word_lists;
create policy "lists - save while member"
  on public.teacher_word_lists for insert
  to authenticated
  with check (user_id = auth.uid() and public.teacher_pack_is_active(auth.uid()));

drop policy if exists "lists - update while member" on public.teacher_word_lists;
create policy "lists - update while member"
  on public.teacher_word_lists for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.teacher_pack_is_active(auth.uid()));

revoke all on public.teacher_word_lists from anon;
grant select, insert, update, delete on public.teacher_word_lists to authenticated;

-- At most 200 lists per teacher, and updated_at kept current.
create or replace function public.teacher_word_lists_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if (select count(*) from public.teacher_word_lists where user_id = new.user_id) >= 200 then
      raise exception 'You can save up to 200 word lists. Delete one to save another.'
        using errcode = 'P0001';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.teacher_word_lists_guard() from public, anon, authenticated;

drop trigger if exists teacher_word_lists_guard on public.teacher_word_lists;
create trigger teacher_word_lists_guard
  before insert or update on public.teacher_word_lists
  for each row execute function public.teacher_word_lists_guard();
