# Family OS Authentication

## Architecture choice

Family OS remains a static React/Vite PWA hosted on GitHub Pages. Supabase browser authentication is used instead of Supabase SSR, because Next.js App Router SSR requires a Next.js server deployment and conflicts with the approved static-hosting architecture.

The browser holds the Supabase publishable/anon key only. The service-role key is never included in browser code or `VITE_*` variables.

## Authentication flow

1. `AuthProvider` loads the persisted Supabase session.
2. `onAuthStateChange` keeps the React session state synchronized.
3. `ProtectedRoute` blocks application routes while signed out.
4. `LoginPage` signs in with email and password.
5. `HouseholdGate` verifies the signed-in user has a household membership.
6. Users without membership are sent to the secure household creation flow.
7. `create_household` is an authenticated RPC. It derives `auth.uid()` on the server and creates the household plus owner membership.
8. Logout clears the Supabase session and protected routes become unavailable.

## Sensitive operations

Every sensitive operation must call Supabase with the authenticated session and verify household membership in RLS or through an authenticated database function. Client-provided `household_id` is never trusted as an authorization proof.

The initial household creation RPC validates the name and authenticated user in PostgreSQL. The browser does not supply a user ID or role.

## Session routing

Hash routing is used for GitHub Pages. Protected routes are enforced in React for navigation UX and by Supabase RLS for data authorization.
