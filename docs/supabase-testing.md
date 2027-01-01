# Supabase Foundation Manual Testing

## Setup

1. Create a Supabase project.
2. Apply `supabase/migrations/20270101000000_family_foundation.sql` using the Supabase SQL editor or Supabase CLI.
3. Enable email/password authentication.
4. Copy `.env.example` to `.env.local`.
5. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
6. Start the app with `npm run dev`.

## Authentication

1. Create a test user in Supabase Auth.
2. Open `/login`, sign in, and verify protected routes load.
3. Sign out and verify protected routes redirect to `/login`.
4. Refresh a protected page and verify the session persists.

## Household creation

1. Sign in as a user with no households.
2. Verify the app redirects to `/household/new`.
3. Create a household with a valid name.
4. Verify the current user owns one household and one owner membership.
5. Attempt a short or empty name and verify rejection.

## RLS isolation

1. Create two users and one household per user.
2. Confirm each user can see only their own household.
3. Attempt direct reads/writes in Supabase for the other household and confirm denial.
4. Attempt direct household insert and household membership insert and confirm denial.
5. Confirm only owner/admin members can update household metadata.
6. Confirm a normal member cannot update another member or invitation.
7. Confirm a normal member cannot invite or revoke an invitation.

## Diagnose household lookup redirects

If creation succeeds but the app redirects back to household creation, run:

```sql
select hm.household_id, hm.user_id, hm.role, h.name
from public.household_members hm
join public.households h on h.id = hm.household_id
where hm.user_id = auth.uid();
```

Run this while authenticated as the test user from the Supabase SQL Editor. The app now displays lookup errors instead of silently treating them as missing households.

## SQL type regeneration

After schema changes, run:

```bash
npx supabase link --project-ref <project-ref>
npx supabase gen types typescript --linked --schema public > src/types/database.ts
```

Review the generated diff before committing.
