# Family OS Deployment Guide

## Production model

Family OS is deployed as a static Vite application to GitHub Pages. The repository name is `family-os`, and the production base path is `/family-os/`.

## GitHub Pages setup

1. Push the repository to GitHub on the `main` branch.
2. Open repository Settings -> Pages.
3. Set Source to GitHub Actions.
4. Protect `main` with normal repository review rules.
5. Run the Deploy Family OS workflow manually or push to `main`.

The workflow builds strict TypeScript and the Vite production bundle before uploading `dist` to Pages.

## Environment configuration

The browser receives public configuration only. Add public Supabase values through repository/environment variables only after Supabase integration is approved. Never add a service-role key or OpenAI key to a `VITE_*` variable.

Supabase Edge Function secrets are configured in the Supabase project, not GitHub Pages.

## Build locally

```bash
npm ci
npm run typecheck
npm run build
npm run dev
```

The production build is written to `dist`.

## Routing

The application currently uses hash routing, avoiding a server rewrite requirement on GitHub Pages. Assets and PWA manifest URLs use the `/family-os/` base path.

## PWA deployment

Deployment must include `manifest.webmanifest`, generated service-worker assets, and icons. Private API responses must not be added to runtime caching.

## Rollback

Rollback through GitHub Pages by reverting the offending commit and re-running the deployment workflow. Database migrations require a separate reviewed forward or rollback plan and are not reversed by frontend rollback.
