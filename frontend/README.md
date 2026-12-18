# ReelGrab frontend

The ReelGrab frontend is a mobile-first Next.js App Router interface for an authorized social-video export workflow. It is intentionally frontend-only: no social-media media is fetched, no accounts are connected, and no file can be downloaded.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`.

Quality checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Routes

- `/` — main ReelGrab landing page
- `/instagram-video-downloader` — Instagram-focused landing page
- `/facebook-video-downloader` — Facebook-focused landing page
- `/tiktok-video-downloader` — TikTok-focused landing page

## Structure

```text
src/
  app/                         # App Router pages, root layout, global styles, route metadata
    [platform]-video-downloader # Dedicated SEO-aware platform pages
  components/
    brand.tsx                  # Reusable ReelGrab identity
    header.tsx                 # Responsive primary navigation
    download-experience.tsx    # URL input, platform detection, paste and UI states
    video-preview.tsx          # Explicit mock-only video result/format state
    landing-sections.tsx       # How it works, platforms, FAQ
    platform-landing.tsx       # Shared platform-route composition
    footer.tsx                 # Footer navigation and contact links
  lib/platforms.ts             # Platform metadata, URL detection, and route helpers
```

## Frontend test behavior

The URL form recognizes Instagram, Facebook, and TikTok hostnames while typing. The Paste control requests browser clipboard access and gives an accessible error if permission is unavailable or denied. A valid recognized URL shows a clearly labelled mock preview after a short loading state. The download option is disabled and explicitly says that a backend connection is required.

This mock flow is for interface testing only. It does not make network requests to a social platform and must be replaced with the approved, account-connected API workflow defined in the repository’s `docs/` plan before real retrieval is enabled.
