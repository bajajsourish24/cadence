-- Cadence database schema.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Safe to re-run: every statement is idempotent.
--
-- Security model
--   * Every table has Row Level Security ON. A signed-in user can only ever read or
--     write rows whose owner is their own auth.uid(). Anonymous visitors get nothing.
--   * The browser only holds the publishable (anon) key. The service-role key is
--     never used by the app.

-- ── Profiles: the name people sign up with ───────────────────────────────────
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 64),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: read own"   on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: read own"   on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: insert own" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- ── User data: one JSON document per user (categories, logs, settings) ───────
create table if not exists public.user_data (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  data           jsonb  not null,
  schema_version int    not null check (schema_version between 1 and 100),
  revision       bigint not null default 1,
  updated_at     timestamptz not null default now(),
  constraint user_data_is_object check (jsonb_typeof(data) = 'object'),
  constraint user_data_size check (pg_column_size(data) <= 5000000)
);

alter table public.user_data enable row level security;

drop policy if exists "user_data: read own"   on public.user_data;
drop policy if exists "user_data: insert own" on public.user_data;
drop policy if exists "user_data: update own" on public.user_data;
drop policy if exists "user_data: delete own" on public.user_data;
create policy "user_data: read own"   on public.user_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "user_data: insert own" on public.user_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "user_data: update own" on public.user_data for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "user_data: delete own" on public.user_data for delete to authenticated using ((select auth.uid()) = user_id);

-- Anonymous visitors have no business with these tables at all.
revoke all on public.profiles  from anon;
revoke all on public.user_data from anon;
grant select, insert, update          on public.profiles  to authenticated;
grant select, insert, update, delete  on public.user_data to authenticated;

-- ── Keep updated_at honest ───────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ── Create a profile automatically when someone signs up ─────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), 'Friend'), 64)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Save with optimistic locking ─────────────────────────────────────────────
-- Saves only if nobody else saved since `base_revision` (another device, another
-- tab). Returns the new revision, or -1 on conflict so the app can merge first.
-- Runs as the caller (security invoker), so Row Level Security still applies.
create or replace function public.save_user_data(p_data jsonb, p_schema_version int, p_base_revision bigint)
returns bigint language plpgsql security invoker set search_path = '' as $$
declare
  uid uuid := auth.uid();
  new_rev bigint;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;

  if p_base_revision = 0 then
    insert into public.user_data (user_id, data, schema_version, revision)
    values (uid, p_data, p_schema_version, 1)
    on conflict (user_id) do nothing
    returning revision into new_rev;
  else
    update public.user_data
       set data = p_data, schema_version = p_schema_version,
           revision = revision + 1, updated_at = now()
     where user_id = uid and revision = p_base_revision
    returning revision into new_rev;
  end if;

  return coalesce(new_rev, -1);
end $$;

revoke all on function public.save_user_data(jsonb, int, bigint) from public, anon;
grant execute on function public.save_user_data(jsonb, int, bigint) to authenticated;

-- ── Let people delete their own account (and, by cascade, all their data) ────
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
