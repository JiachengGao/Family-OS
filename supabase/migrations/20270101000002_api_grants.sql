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

grant select, insert, update, delete on public.calendar_events to authenticated;
grant select, insert, update, delete on public.expenses to authenticated;
grant select, insert, update, delete on public.incomes to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.bills to authenticated;
grant select, insert, update, delete on public.ai_conversations to authenticated;
grant select, insert, update, delete on public.ai_messages to authenticated;

revoke all on public.calendar_events from anon;
revoke all on public.expenses from anon;
revoke all on public.incomes from anon;
revoke all on public.tasks from anon;
revoke all on public.bills from anon;
revoke all on public.ai_conversations from anon;
revoke all on public.ai_messages from anon;

commit;
