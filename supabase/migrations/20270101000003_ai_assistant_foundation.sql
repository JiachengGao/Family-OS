begin;

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  timezone text not null default 'America/Los_Angeles',
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint calendar_events_title_length
    check (char_length(btrim(title)) between 1 and 200),
  constraint calendar_events_time_range
    check (ends_at is null or ends_at > starts_at)
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'USD',
  description text not null,
  category text not null,
  occurred_on date not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expenses_amount_positive check (amount > 0),
  constraint expenses_currency_iso check (char_length(currency) = 3),
  constraint expenses_description_length
    check (char_length(btrim(description)) between 1 and 300)
);

create table public.incomes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  amount numeric(12,2) not null,
  currency text not null default 'USD',
  description text not null,
  category text not null,
  occurred_on date not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint incomes_amount_positive check (amount > 0),
  constraint incomes_currency_iso check (char_length(currency) = 3),
  constraint incomes_description_length
    check (char_length(btrim(description)) between 1 and 300)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  description text,
  due_at timestamptz,
  completed_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_title_length
    check (char_length(btrim(title)) between 1 and 200)
);

create table public.bills (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  title text not null,
  amount numeric(12,2) not null,
  currency text not null default 'USD',
  due_on date not null,
  paid_at timestamptz,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bills_amount_positive check (amount > 0),
  constraint bills_title_length
    check (char_length(btrim(title)) between 1 and 200)
);

create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  household_id uuid not null references public.households(id) on delete cascade,
  role text not null,
  content text not null,
  tool_name text,
  tool_arguments jsonb,
  tool_status text,
  idempotency_key text,
  created_at timestamptz not null default now(),
  constraint ai_messages_role check (role in ('user', 'assistant', 'tool')),
  constraint ai_messages_tool_status
    check (tool_status is null or tool_status in ('preview', 'confirmed', 'rejected', 'completed'))
);

create unique index ai_messages_idempotency_key_uq
  on public.ai_messages(idempotency_key)
  where idempotency_key is not null;
create index ai_conversations_user_household_idx
  on public.ai_conversations(household_id, user_id, updated_at desc);
create index ai_messages_conversation_created_idx
  on public.ai_messages(conversation_id, created_at);
create index calendar_events_household_starts_idx
  on public.calendar_events(household_id, starts_at);
create index expenses_household_occurred_idx
  on public.expenses(household_id, occurred_on);
create index incomes_household_occurred_idx
  on public.incomes(household_id, occurred_on);
create index tasks_household_due_idx
  on public.tasks(household_id, due_at);
create index bills_household_due_idx
  on public.bills(household_id, due_on);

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

create trigger calendar_events_set_updated_at
before update on public.calendar_events
for each row execute function public.set_updated_at();
create trigger expenses_set_updated_at
before update on public.expenses
for each row execute function public.set_updated_at();
create trigger incomes_set_updated_at
before update on public.incomes
for each row execute function public.set_updated_at();
create trigger tasks_set_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();
create trigger bills_set_updated_at
before update on public.bills
for each row execute function public.set_updated_at();
create trigger ai_conversations_set_updated_at
before update on public.ai_conversations
for each row execute function public.set_updated_at();

alter table public.calendar_events enable row level security;
alter table public.expenses enable row level security;
alter table public.incomes enable row level security;
alter table public.tasks enable row level security;
alter table public.bills enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

create policy calendar_events_household
on public.calendar_events for all to authenticated
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy expenses_household
on public.expenses for all to authenticated
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy incomes_household
on public.incomes for all to authenticated
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy tasks_household
on public.tasks for all to authenticated
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy bills_household
on public.bills for all to authenticated
using (public.is_household_member(household_id))
with check (public.is_household_member(household_id));

create policy ai_conversations_user_household
on public.ai_conversations for all to authenticated
using (
  user_id = auth.uid()
  and public.is_household_member(household_id)
)
with check (
  user_id = auth.uid()
  and public.is_household_member(household_id)
);

create policy ai_messages_owner_household
on public.ai_messages for all to authenticated
using (
  public.is_household_member(household_id)
  and exists (
    select 1
    from public.ai_conversations conversation
    where conversation.id = conversation_id
      and conversation.household_id = household_id
      and conversation.user_id = auth.uid()
  )
)
with check (
  public.is_household_member(household_id)
  and exists (
    select 1
    from public.ai_conversations conversation
    where conversation.id = conversation_id
      and conversation.household_id = household_id
      and conversation.user_id = auth.uid()
  )
);

commit;
