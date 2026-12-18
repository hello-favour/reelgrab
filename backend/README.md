# ReelGrab API foundation

This service is the security-first backend foundation for ReelGrab. It validates and classifies direct social-media video URLs, but it does not retrieve media yet. Every provider adapter currently returns an explicit `503 provider_unavailable` response; no fake media metadata, file URL, or download is produced.

## Run locally

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The default server runs on `http://localhost:4000`.

```bash
npm run typecheck
npm test
npm run build
npm start
```

## API

### `GET /health`

Returns a standard success envelope when the process is running.

### `POST /api/v1/videos/resolve`

Request:

```json
{ "url": "https://www.tiktok.com/@creator/video/123456789" }
```

The API accepts direct HTTPS Instagram, Facebook, and TikTok video URLs only. It rejects unsupported hosts, loopback/private IPs, embedded credentials, fragments, custom ports, unrecognized paths, malformed JSON, and over-sized request bodies before an adapter is called.

Current response for a valid URL:

```json
{
  "success": false,
  "error": {
    "code": "provider_unavailable",
    "message": "tiktok media retrieval is not configured. No media was fetched.",
    "details": { "platform": "tiktok", "reason": "authorized_integration_required" }
  },
  "meta": { "requestId": "..." }
}
```

All responses use either `{ success: true, data, meta }` or `{ success: false, error, meta }`. `meta.requestId` is also returned in `X-Request-Id` for support and tracing.

## Module responsibilities

| Module | Responsibility |
| --- | --- |
| `src/config/env.ts` | Loads `.env` and rejects invalid ports, origins, rate limits, and body-size configuration at startup. |
| `src/app.ts` | Composes Express, Helmet, CORS, JSON size limits, rate limiting, routes, and error handling. |
| `src/server.ts` | Owns process startup and graceful shutdown only. |
| `src/middleware/` | Adds a request ID and safe request log, performs Zod body validation, handles not-found routes and errors. |
| `src/lib/api-response.ts` | Produces the consistent success/error API envelopes. |
| `src/lib/logger.ts` | Emits structured logs and recursively redacts token, secret, password, cookie, and authorization fields. Request bodies and query strings are not logged. |
| `src/services/platform-detection.service.ts` | Identifies only allow-listed direct platform hosts. |
| `src/services/url-validation.service.ts` | Applies SSRF/URL safety checks, validates known video path formats, strips tracking data, and returns a canonical URL/resource ID. It never fetches a submitted URL or follows redirects. |
| `src/providers/media-provider.ts` | Defines the common adapter contract. |
| `src/providers/*provider.ts` | Separate Instagram, Facebook, and TikTok placeholders. They are intentionally unavailable until an approved integration is configured. |
| `src/providers/provider-registry.ts` | Resolves the correct adapter from the detected platform. |
| `src/api/videos/` | Defines the resolve request schema, controller, and `/api/v1/videos/resolve` route. |
| `src/tests/` | Unit and HTTP-level tests for host detection, URL safety, normalization, and unavailable-provider behavior. |

## Security notes

- CORS allows only exact origins from `FRONTEND_ORIGINS`; never use `*` for a credentialed future API.
- Helmet, rate limiting, bounded JSON parsing, strict Zod validation, and request IDs are enabled globally.
- The URL is parsed only; it is never fetched. This avoids server-side redirects and prevents SSRF in the current foundation.
- When a real provider integration is approved, preserve the allow-list and add a second hostname/IP/redirect validation layer around any provider-issued retrieval URL. Do not use scraping, cookies, private endpoints, or DRM/access-control bypasses.
