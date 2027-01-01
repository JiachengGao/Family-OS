# Family OS Development Roadmap

## Phase 0: Foundation

- Static React/TypeScript/Vite application.
- GitHub Pages build and deployment.
- Mobile-first application shell.
- English and Simplified Chinese resources.
- PWA manifest and application-shell caching.
- Architecture, database, security, deployment, and repository rules.

## Phase 1: Supabase foundation

- Provision project and environments.
- Add public browser configuration through a safe environment boundary.
- Implement profiles and household membership.
- Implement RLS and automated authorization tests.
- Add authentication UI and protected route state.
- Establish Supabase service modules and Zod schemas.

## Phase 2: Core household modules

- Dashboard and household overview.
- Family calendar.
- Tasks.
- Income and expenses.
- Bills.
- Assets and maintenance.
- Family documents and Storage.

Each module requires domain contracts, service adapters, UI, validation, tests, RLS policy review, and localization.

## Phase 3: AI Assistant

- Design the Edge Function contract.
- Add server-side secret handling.
- Integrate OpenAI only through Supabase Edge Functions.
- Add per-household usage controls, audit logging, and prompt/data minimization.
- Add localized assistant UI and test failure states.

## Phase 4: Offline and synchronization

- Convert the IndexedDB queue design into tested synchronization behavior.
- Define idempotency, conflict resolution, retry policy, and queue cleanup.
- Test online/offline transitions and partial failures.
- Only then claim full offline synchronization.

## Phase 5: Hardening

- End-to-end tests.
- Accessibility review.
- Performance and bundle analysis.
- PWA install/update testing.
- Security review and RLS penetration tests.
- Monitoring and operational runbooks.
