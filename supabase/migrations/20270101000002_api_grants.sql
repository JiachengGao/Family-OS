begin;

grant usage on schema public to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select on public.households to authenticated;
grant update on public.households to authenticated;
grant select on public.household_members to authenticated;
grant update, delete on public.household_members to authenticated;
grant select, insert, update, delete on public.household_invitations to authenticated;

revoke all on public.household_members from anon;
revoke all on public.households from anon;
revoke all on public.household_invitations from anon;
revoke all on public.profiles from anon;

commit;
