# Family OS RLS Policies

RLS is enabled on `profiles`, `households`, `household_members`, and `household_invitations`.

## Membership helpers

`is_household_member(household_id)` and `is_household_admin(household_id)` are `SECURITY DEFINER` SQL helpers. They read `auth.uid()` and query membership with a fixed `search_path`. This avoids recursive RLS policy queries on `household_members`.

## Profiles

- Users can select only their own profile.
- Users can update only their own profile.
- The auth-user trigger creates a profile automatically.

## Households

- Members can select households they belong to.
- Owners and admins can update household metadata.
- Direct browser inserts are denied. `create_household` is the only supported creation path.

## Household members

- Members can see membership rows for households they belong to.
- Owners and admins can update membership roles.
- Owners and admins can remove another member.
- Direct browser inserts are denied. Household creation assigns the owner server-side.

The browser cannot create arbitrary memberships or promote a user by supplying a household ID and role.

## Invitations

The invitation table provides future invitation architecture. Owners and admins can create, view, revoke, or update invitation records. Email delivery is not implemented.

The table stores a server-generated token hash rather than an email transport credential. The role constraint permits only `admin` or `member`, preventing owner invitation records.

## SECURITY DEFINER boundary

`create_household` and the auth-profile trigger use `SECURITY DEFINER`. They are documented, narrowly scoped exceptions:

- `create_household` requires `auth.uid()`, validates input, creates exactly one household, and inserts the authenticated user as owner.
- The auth trigger creates only the matching profile for the newly created auth user.
- Both functions use an empty `search_path`.

No function accepts or trusts a client-supplied user ID or household role.
