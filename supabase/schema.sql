-- Safe to run on a new or existing project. Saved sessions are kept.
create table if not exists public.sessions (
  slug text primary key check (slug ~ '^[a-z0-9_-]{1,64}$'),
  data jsonb not null check (pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now()
);
alter table public.sessions enable row level security;
drop policy if exists "read" on public.sessions;
drop policy if exists "create" on public.sessions;
drop policy if exists "edit" on public.sessions;
revoke all on public.sessions from anon, authenticated;

alter table public.sessions add column if not exists version bigint not null default 1;
alter table public.sessions add column if not exists created_at timestamptz not null default '2000-01-01';
alter table public.sessions alter column created_at set default now();

create or replace function public.get_session(p_slug text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select data || jsonb_build_object('version', version) from public.sessions where slug = p_slug;
$$;

drop function if exists public.save_session(text, jsonb);
-- returns the new version, 0 if nothing is stored, -1 if someone else saved first
create or replace function public.save_session(p_slug text, p_data jsonb, p_version bigint)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  cur bigint;
  blank boolean := coalesce(p_data->>'content', '') ~ '^\s*$';
begin
  select version into cur from public.sessions where slug = p_slug for update;
  if not found then
    if blank then return 0; end if;
    perform pg_advisory_xact_lock(1);
    if (select count(*) from public.sessions where created_at > now() - interval '1 minute') >= 30 then
      raise exception 'too many new sessions';
    end if;
    insert into public.sessions (slug, data) values (p_slug, p_data) on conflict (slug) do nothing;
    if not found then return -1; end if;
    return 1;
  end if;
  if cur <> p_version then return -1; end if;
  if blank then
    delete from public.sessions where slug = p_slug;
    return 0;
  end if;
  update public.sessions set data = p_data, version = cur + 1, updated_at = now() where slug = p_slug;
  return cur + 1;
end $$;

revoke execute on function public.get_session(text), public.save_session(text, jsonb, bigint) from public;
grant execute on function public.get_session(text), public.save_session(text, jsonb, bigint) to anon;

-- room for at least 12,00,000 characters
alter table public.sessions drop constraint if exists sessions_data_check;
alter table public.sessions add constraint sessions_data_check check (pg_column_size(data) < 10000000);