begin;

insert into public.profiles(id)
select id
from auth.users
on conflict (id) do nothing;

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

  insert into public.profiles(id)
  values (authenticated_user)
  on conflict (id) do nothing;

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

commit;
