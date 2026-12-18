# Technical architecture

## 1. Architecture decision

Use a small modular monolith first: Next.js serves the web application, an Express API owns authorization and transfer orchestration, MongoDB stores application records, Redis/BullMQ runs long-lived provider work, and private object storage holds temporary media. Platform-specific behavior lives behind adapters. This keeps an early codebase understandable while making provider integrations independently testable and feature-gated.

Do not run media downloads inside a Next.js request handler. Provider exports can take minutes or hours, and downloads may be large. HTTP requests only validate and enqueue work.

## 2. System context

```text
Browser (Next.js) ── HTTPS ──> Express API ──> MongoDB
       │                         │   │
       │                         │   └──> Redis/BullMQ ──> Worker
       │                         │                            │
       │                         └──> OAuth providers          ├──> Official Meta/TikTok APIs
       │                                                      └──> private object storage
       └── signed download URL <───────────────────────────────────────────────┘
```

No component fetches the URL pasted by the user. The adapter uses a provider-issued identifier or an approved export request after authorization.

## 3. Component responsibilities

| Component | Responsibility | Must not do |
| --- | --- | --- |
| Next.js App Router frontend | URL entry, status UI, OAuth redirects, consent UI, authenticated calls to API. | Store provider secrets or directly retrieve media. |
| Express API | Validation, session authorization, OAuth token exchange, capabilities, transfer creation, status, audit events. | Download large media synchronously. |
| Provider adapters | Parse canonical URLs, declare capabilities, translate provider responses, start/check authorized transfers. | Scrape pages, use undocumented endpoints, or bypass access restrictions. |
| BullMQ worker | Execute bounded jobs, poll permitted provider operations, stream approved file to storage, enforce lifecycle. | Trust unvalidated job data or expose secrets/log media URLs. |
| MongoDB/Mongoose | Users, connections, transfer metadata, consent and audit records. | Store video bytes or plaintext OAuth refresh tokens. |
| Redis/BullMQ | Queue, retry/backoff, rate-limit coordination, short-lived state. | Be the source of truth for completed transfers. |
| Object storage | Encrypted temporary objects and signed downloads. | Public buckets or permanent retention by default. |

## 4. Platform adapter contract

Each adapter implements the same domain contract. This is an architectural interface, not a promise that every platform supports every operation.

```text
PlatformAdapter
  platform: 'instagram' | 'facebook' | 'tiktok'
  parseUrl(url): CanonicalResource | UnsupportedUrl
  getCapabilities(connection?, resource): CapabilityDecision
  beginAuthorizedTransfer(input): ProviderTransferReference
  checkTransfer(reference): ProviderTransferState
  getAuthorizedMedia(reference): ApprovedMediaStream | NotAvailable
```

The orchestrator never falls back to a generic downloader. If `getCapabilities` is not `allowed`, it returns a policy result and does not enqueue retrieval. Adapters receive a narrowly scoped token provider, rather than raw secrets or database access.

## 5. Transfer state machine

```text
draft -> queued -> awaiting_provider -> processing -> ready -> expired
                 \-> failed
queued | awaiting_provider | processing -> cancelled
```

- Terminal states are `ready`, `failed`, `cancelled`, and `expired`.
- Jobs are idempotent using an opaque request key; retries reuse the same transfer record.
- Provider rate-limit errors use bounded exponential backoff with jitter. Permission, unsupported, copyright/DRM, and malformed-media errors are not retried.
- A worker verifies response content type, size, redirect policy, checksum (when available), and maximum duration/bytes before marking `ready`.

## 6. Data model (MongoDB)

| Collection | Key fields | Notes |
| --- | --- | --- |
| `users` | `_id`, email/auth identity, status, createdAt | Authentication provider details; minimize PII. |
| `providerConnections` | userId, platform, providerSubjectId, encryptedTokens, scopes, expiresAt, status | One logical linked account per provider subject; refresh credentials server-side. |
| `transfers` | userId, platform, canonicalResource, connectionId, state, providerReference, objectKey, metadata, expiry | `objectKey` is private; no public URL is persisted. |
| `consents` | userId, transferId, statementVersion, acceptedAt, IP hash | Version consent text; retain per legal schedule. |
| `auditEvents` | actor, action, target, result, requestId, timestamp | Append-only application audit log; redact secrets. |
| `idempotencyKeys` | userId, key hash, request hash, transferId, expiry | Allows safe retry of create calls. |

Indexes: unique `(platform, providerSubjectId)` for connections; `(userId, createdAt)` for histories; `(state, updatedAt)` for operations; TTL indexes only for records that policy permits to expire. Storage lifecycle deletion is separately enforced and monitored.

## 7. Folder structure

```text
reelgrab/
  docs/
  frontend/
    src/
      app/                 # App Router pages, layouts, route-level UI
      components/          # reusable presentational components
      features/transfers/  # URL intake, connection, status UI
      lib/                 # typed API client, validation helpers
      types/
    public/
  backend/
    src/
      server.ts            # Express composition only
      config/              # validated environment configuration
      api/                 # routers, controllers, request schemas
      application/         # use cases: createTransfer, connectAccount
      domain/              # transfer types, states, policy decisions
      adapters/
        instagram/         # official Meta integration only
        facebook/          # official Meta integration only
        tiktok/            # official TikTok integration only
        shared/            # token/client abstractions, no platform logic
      infrastructure/      # Mongo, Redis, BullMQ, object storage, crypto
      workers/             # worker bootstrap and job processors
      middleware/          # auth, rate limit, request ID, error handling
      models/              # Mongoose schemas/repositories
      tests/
        unit/
        integration/
        contract/
```

The existing starter folders are retained. No source-code reorganization is needed until this plan is approved.

## 8. Deployment topology and growth path

Start with one frontend service, one API service, and one worker service. Keep the database, Redis, and object storage managed services. Place the API/worker in a private network where supported; expose only the frontend/API ingress over HTTPS. Use a separate staging environment with separate OAuth apps/credentials and storage bucket.

Scale by increasing workers first, constrained by a per-provider concurrency and rate-limit key. Then separate workers by platform queue. Only split adapters into services if teams, failure isolation, or provider traffic justify it. The stable REST contract and queue messages make this later split possible without changing the frontend.

## 9. Reliability and observability

- Correlate browser request ID, API log ID, queue job ID, adapter request ID, and provider trace/log ID.
- Emit metrics for validation outcomes, transfer states, queue delay, provider errors, byte counts, object deletion lag, and signed-link use.
- Alert on failed deletion, abnormal denial rates, provider auth failures, queue backlog, storage egress spikes, and adapter error-rate changes.
- Back up MongoDB; test restore. Redis is disposable queue state but jobs must tolerate restarts.
- Use feature flags per platform and operation. A provider policy/API change can disable only one adapter without taking down the product.
