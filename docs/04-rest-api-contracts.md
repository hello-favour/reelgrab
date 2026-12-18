# REST API contracts

## 1. Conventions

- Base path: `/v1`.
- JSON request/response bodies; UTC ISO-8601 timestamps; opaque IDs.
- Browser authentication uses secure, `HttpOnly`, `SameSite=Lax` session cookies. State-changing calls also require CSRF protection.
- All authenticated writes accept `Idempotency-Key` (8–128 printable characters). Reusing a key with a different request body returns `409`.
- Error body is `{ "error": { "code", "message", "requestId", "details?" } }`. Messages are safe to show; logs contain provider details after redaction.
- Provider access tokens, object keys, raw provider media URLs, and internal stack traces never appear in responses.

## 2. Resource shapes

```json
{
  "platform": "tiktok",
  "originalUrl": "https://www.tiktok.com/@example/video/123",
  "canonicalResource": {
    "kind": "video",
    "externalId": "123",
    "canonicalUrl": "https://www.tiktok.com/@example/video/123"
  }
}
```

```json
{
  "id": "trf_01J...",
  "platform": "tiktok",
  "state": "queued",
  "requestedAt": "2026-12-18T10:00:00Z",
  "updatedAt": "2026-12-18T10:00:01Z",
  "expiresAt": null,
  "failure": null,
  "download": null
}
```

When ready, `download` is `{ "url": "https://...", "expiresAt": "...", "filename": "reelgrab-tiktok-123.mp4", "contentType": "video/mp4", "bytes": 123456 }`. It is a one-time or short-lived signed URL.

## 3. Public capability and validation routes

### `POST /v1/resources/inspect`

Validates a pasted URL without resolving/fetching it. Anonymous access is rate-limited.

Request:

```json
{ "url": "https://www.instagram.com/reel/ABC/" }
```

Response `200`:

```json
{
  "platform": "instagram",
  "canonicalUrl": "https://www.instagram.com/reel/ABC/",
  "resourceKind": "reel",
  "capability": {
    "state": "requires_connection",
    "operation": "authorized_export",
    "message": "Instagram export is not enabled through an approved adapter."
  }
}
```

Possible capability states: `available`, `requires_login`, `requires_connection`, `not_available`, and `unsupported_url`. `available` still requires the caller to satisfy authorization at transfer creation.

### `GET /v1/capabilities`

Returns enabled operations per platform and documentation URLs. It lets the frontend avoid promising a disabled integration.

## 4. Authentication and provider connections

### `POST /v1/auth/logout`

Ends the app session and returns `204`.

### `POST /v1/connections/:platform/authorize`

Authenticated. Creates a PKCE OAuth transaction and returns `{ "authorizationUrl": "..." }`. Supported path values are `instagram`, `facebook`, and `tiktok`; an unconfigured adapter returns `409 provider_not_enabled`.

### `GET /v1/connections/:platform/callback`

OAuth callback. Validate state, nonce where applicable, PKCE, issuer, audience, redirect URI, and token response server-side; redirect only to an allow-listed frontend completion route.

### `GET /v1/connections`

Authenticated. Returns safe connection summaries: platform, linked provider subject/display name where allowed, granted scopes, status, and expiry. It never returns tokens.

### `DELETE /v1/connections/:connectionId`

Authenticated and CSRF-protected. Revokes provider access where supported, deletes encrypted tokens, cancels eligible queued transfers, and returns `204`.

## 5. Transfers

### `POST /v1/transfers`

Authenticated, CSRF-protected, idempotent. The server repeats URL parsing and policy evaluation; browser validation is not trusted.

Request:

```json
{
  "url": "https://www.tiktok.com/@example/video/123",
  "connectionId": "pcn_01J...",
  "consent": {
    "statementVersion": "2026-12-18",
    "confirmed": true
  }
}
```

Response `202`: a transfer resource with `state: "queued"` and `Location: /v1/transfers/trf_01J...`.

Validation rules:

- `url`, `connectionId`, consent statement version, and `confirmed: true` are required.
- The connection must belong to the authenticated user and match the platform.
- Adapter capability must be enabled; resource eligibility and platform scopes must pass.
- Enforce per-user daily counts, active-job count, platform quotas, maximum anticipated bytes, and duplicate suppression.

### `GET /v1/transfers/:transferId`

Authenticated owner (or future workspace role) only. Returns current state and safe failure reason. Return `410 transfer_expired` after history/object retention ends.

### `GET /v1/transfers?cursor=&limit=20&state=`

Authenticated, cursor-paginated history. Maximum `limit` is 50.

### `POST /v1/transfers/:transferId/cancel`

Authenticated owner, idempotent. Returns `200` with `state: "cancelled"` when work can be stopped; returns `409 transfer_terminal` for ready/failed/expired work.

### `POST /v1/transfers/:transferId/download-link`

Authenticated owner. Only allowed in `ready` state. Issues a fresh short-lived signed link after rate-limit and ownership checks. Do not return the storage key.

### `DELETE /v1/transfers/:transferId`

Authenticated owner. Removes the object and mutable transfer metadata as policy allows; preserve only the minimum legally required, redacted audit record. Return `202` if deletion is asynchronous.

## 6. Operations routes

Internal routes require separate service authentication and network restriction.

- `GET /health/live` — process is alive.
- `GET /health/ready` — database, queue, key configuration, and required dependencies are usable; never exposes credentials.
- `POST /v1/provider-webhooks/tiktok` — only if approved portability webhooks are enabled; verify signature, timestamp, replay ID, and expected event type before queuing reconciliation.

## 7. Error taxonomy

| HTTP | Code | Meaning | Client action |
| --- | --- | --- | --- |
| 400 | `invalid_url` | URL malformed or unsupported host/path. | Correct URL. |
| 401 | `unauthenticated` | App session missing/expired. | Sign in. |
| 403 | `consent_required` / `not_authorized` | User has not consented or provider/account does not authorize the resource. | Connect eligible account or stop. |
| 404 | `transfer_not_found` | No resource visible to this user. | Do not reveal another user’s resource. |
| 409 | `provider_not_enabled` / `duplicate_request` / `transfer_terminal` | Capability disabled or conflicting state. | Use reported existing job or try later. |
| 410 | `transfer_expired` | Delivery object/history is no longer available. | Create a new authorized transfer. |
| 413 | `media_too_large` | Provider result exceeds configured limit. | Use provider-native export or a future tier if approved. |
| 422 | `provider_rejected` / `media_not_eligible` | Provider says resource/settings/rights do not allow transfer. | No fallback bypass. |
| 429 | `rate_limited` | User, platform, or API quota limit reached. | Honor `Retry-After`. |
| 502/503 | `provider_unavailable` | Temporary official provider failure. | Retry only if safe; worker manages normal retries. |
