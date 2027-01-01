# Family OS Architecture

## Goals

Family OS is a mobile-first household management PWA for households organized around a shared `household_id`. The production frontend is a static React application hosted by GitHub Pages. Supabase supplies authentication, PostgreSQL, Storage, Edge Functions, and server-side AI integration. No application server or server-side web framework is used.

## Frontend

- React and TypeScript with strict mode.
- Vite for development and static production builds.
- React Router for client-side navigation.
- Tailwind CSS for utility styling and shadcn/ui-compatible component patterns where appropriate.
- i18next/react-i18next for English and Simplified Chinese.
- Zod for runtime validation at service and form boundaries.
- vite-plugin-pwa for installation, standalone display, and application-shell caching.

The repository should separate concerns:

- `src/components`: reusable presentation components.
- `src/features`: module-level UI and workflow composition.
- `src/services`: Supabase access and external service adapters.
- `src/lib`: framework-neutral utilities and validation.
- `src/i18n`: localization resources.
- `src/types`: shared domain contracts.

Business components should not directly construct Supabase queries. Feature code should depend on service interfaces or hooks that delegate persistence to `src/services`.

## Core modules

The initial shell exposes placeholders for Dashboard, Family Calendar, Tasks, Income and Expenses, Bills, Assets and Maintenance, Family Documents, AI Assistant, and Settings.

## Supabase boundaries

Supabase access belongs in dedicated service modules. The browser receives only public Supabase configuration and a publishable/anon key. Service-role keys, OpenAI keys, and other secrets stay outside frontend code and are accessed only by trusted Edge Functions or deployment secrets.

All AI requests enter through Supabase Edge Functions. The frontend must not call OpenAI directly.

## Household isolation

Every household-owned record includes or resolves through `household_id`. Application queries and RLS policies must enforce membership in that household. UI filtering is not authorization.

## PWA and offline posture

The service worker caches the application shell for offline loading. Private API responses are not runtime-cached. An IndexedDB write queue will be a future synchronization boundary; enqueueing or storing pending writes does not mean writes are synchronized or conflict-free. Full offline synchronization will only be claimed after tested implementation.

## Initial locale and money

The initial locale is English with Simplified Chinese support. User-facing currency is USD and the initial timezone is `America/Los_Angeles`. Stored timestamps remain UTC-capable ISO timestamps with explicit timezone handling at API and UI boundaries.

## GitHub Pages

The production Vite base path is `/family-os/`. GitHub Actions builds the static artifact and deploys `dist` to GitHub Pages. The PWA manifest and assets use the same base path.
