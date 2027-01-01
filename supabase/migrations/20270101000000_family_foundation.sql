begin;

create extension if not exists pgcrypto;

create type public.household_role as enum ('owner', 'admin', 'member');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length
    check (display_name is null or char_length(display_name) <= 80)
);

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint households_name_length check (char_length(btrim(name)) between 2 and 80)
);

create table public.household_members (
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.household_role not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (household_id, user_id),
  constraint household_members_owner_role_consistent
    check (role in ('owner', 'admin', 'member'))
);

create table public.household_invitations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  email text not null,
  role public.household_role not null default 'member',
  token_hash text not null,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  constraint household_invitations_email_length
    check (char_length(email) between 3 and 254),
  constraint household_invitations_role
    check (role in ('admin', 'member')),
  constraint household_invitations_expiry
    check (expires_at > created_at),
  constraint household_invitations_token_hash
    check (char_length(token_hash) >= 32),
  constraint household_invitations_acceptance
    check (accepted_at is null or revoked_at is null)
);

create unique index household_invitations_token_hash_uq
  on public.household_invitations(token_hash);
create index household_invitations_household_id_idx
  on public.household_invitations(household_id);
create index household_invitations_email_idx
  on public.household_invitations(lower(email));
create index household_members_user_id_idx
  on public.household_members(user_id);
create index household_members_household_id_idx
  on public.household_members(household_id);
create index households_created_by_idx
  on public.households(created_by);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger households_set_updated_at
before update on public.households
for each row execute function public.set_updated_at();

create trigger household_members_set_updated_at
before update on public.household_members
for each row execute function public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles(id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

create or replace function public.is_household_member(household uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members
    where household_id = household
      and user_id = auth.uid()
  );
$$;

create or replace function public.is_household_admin(household uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members
    where household_id = household
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.create_household(household_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  authenticated_user uuid := auth.uid();
  household uuid;
begin
  if authenticated_user is null then
    raise exception 'Authentication required';
  end if;

  if household_name is null
     or char_length(btrim(household_name)) < 2
     or char_length(btrim(household_name)) > 80 then
    raise exception 'Household name must be between 2 and 80 characters';
  end if;

  insert into public.households(name, created_by)
  values (btrim(household_name), authenticated_user)
  returning id into household;

  insert into public.household_members(household_id, user_id, role)
  values (household, authenticated_user, 'owner');

  return household;
end;
$$;

revoke all on function public.create_household(text) from public;
grant execute on function public.create_household(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invitations enable row level security;

create policy profiles_select_own
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy profiles_update_own
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy households_select_members
on public.households for select
to authenticated
using (public.is_household_member(id));

create policy households_update_admin
on public.households for update
to authenticated
using (public.is_household_admin(id))
with check (public.is_household_admin(id));

create policy household_members_select_members
on public.household_members for select
to authenticated
using (public.is_household_member(household_id));

create policy household_members_update_admin
on public.household_members for update
to authenticated
using (public.is_household_admin(household_id))
with check (public.is_household_admin(household_id));

create policy household_members_delete_admin
on public.household_members for delete
to authenticated
using (
  public.is_household_admin(household_id)
  and user_id <> auth.uid()
);

create policy household_invitations_select_admin
on public.household_invitations for select
to authenticated
using (public.is_household_admin(household_id));

create policy household_invitations_insert_admin
on public.household_invitations for insert
to authenticated
with check (
  public.is_household_admin(household_id)
  and created_by = auth.uid()
  and role in ('admin', 'member')
);

create policy household_invitations_update_admin
on public.household_invitations for update
to authenticated
using (public.is_household_admin(household_id))
with check (public.is_household_admin(household_id));

create policy household_invitations_delete_admin
on public.household_invitations for delete
to authenticated
using (public.is_household_admin(household_id));

commit;
