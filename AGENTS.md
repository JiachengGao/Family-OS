# Family OS Development Rules

## Architecture

- Use React, TypeScript, Vite, React Router, Tailwind CSS, and Supabase.
- Preserve strict TypeScript; do not introduce `any`.
- Keep presentation components separate from business logic.
- Put Supabase access in `src/services`.
- Keep domain schemas and validation at service boundaries.
- Use Zod for runtime validation.
- Use shadcn/ui-compatible patterns only when they improve accessibility and consistency.

## Security

- Every household-owned record is isolated by `household_id`.
- RLS is required for household data; UI filtering is not authorization.
- Never commit or expose service-role, OpenAI, or signing keys.
- `VITE_*` values are public and must contain no secrets.
- Route all AI requests through Supabase Edge Functions.
- Do not runtime-cache private API or authenticated responses in the service worker.

## PWA and offline behavior

- Preserve application-shell caching and standalone display.
- IndexedDB queues are a future synchronization boundary.
- Do not claim full offline synchronization until synchronization, retry, idempotency, conflicts, and failure recovery are tested.

## Localization and formatting

- Support English and Simplified Chinese.
- Use USD and `America/Los_Angeles` as initial defaults.
- Store timezone-safe timestamps and format according to the active locale.

## Repository and review

- Do not create business database tables or fake production data without an approved roadmap phase.
- Do not connect OpenAI until the AI phase is approved.
- Use focused changes and existing patterns.
- Update relevant documentation with behavior changes.
- Run `npm run typecheck` and `npm run build` before completion.
