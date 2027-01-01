# Family OS Security Design

## Authentication

Supabase Auth manages user identity and sessions. Browser code uses the publishable/anon key only. Session handling must use Supabase-supported secure storage and must not persist passwords or service credentials.

## Authorization

Supabase Row Level Security is mandatory for every household-owned table. Authorization must derive from the authenticated user and household membership. The frontend must not rely on hidden navigation or UI filtering as authorization.

Recommended policy shape:

- Verify `auth.uid()` is authenticated.
- Resolve household membership through a protected membership table or secure database function.
- Compare `household_id` against membership.
- Apply matching SELECT, INSERT, UPDATE, and DELETE policies.

Policies must be tested for direct Supabase access, including cross-household reads and writes.

## Secrets

Never place OpenAI keys, Supabase service-role keys, signing keys, or other secrets in frontend environment variables or source control. `VITE_*` variables are public by design. OpenAI calls belong in Supabase Edge Functions backed by server-side secrets.

## Storage

Document storage must use private buckets and authorization-aware storage policies. Object paths should include household ownership, and metadata queries must be RLS-protected. Signed URLs must have short, purpose-specific lifetimes.

## Edge Functions

Edge Functions are the server-side boundary for privileged operations and AI requests. Functions must authenticate callers, validate request schemas with Zod or equivalent, authorize household membership, and return only necessary fields. Functions must not trust browser-provided household ownership.

## Frontend trust

The frontend treats all API responses as untrusted. Inputs are validated at form and service boundaries. XSS-prone content is rendered through safe React text rendering or sanitized rich-text handling. Third-party scripts are minimized.

## PWA privacy

The service worker caches static application-shell resources only. Private API responses, authenticated JSON, Supabase responses, and signed document content must not be runtime-cached.

## Audit and incident response

Security-sensitive operations should produce audit records where required. Logs must not contain secrets or unnecessary personal data. Dependency updates and RLS test failures block release.
