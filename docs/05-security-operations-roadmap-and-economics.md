# Security, operations, roadmap, and economics

## 1. Security and privacy requirements

| Area | Requirement |
| --- | --- |
| Identity | Use a mature app authentication provider or hardened passwordless/password implementation. Require recent re-authentication before connection deletion/export if risk warrants it. |
| OAuth | Authorization Code + PKCE; exact registered redirects; state/nonce validation; server-side exchange; encrypted-at-rest token storage; scope minimization; revoke/disconnect flow. |
| Secrets | Store provider secrets, token-encryption keys, database URLs, and webhook secrets in a managed secret store. Never commit `.env`, log values, or send them to the browser. Rotate and audit access. |
| Authorization | Verify resource ownership/administrator relationship through the official adapter on every retrieval path. Tenant/user ownership is checked at every API endpoint and job execution. |
| URL safety | Parse against strict hostname/path allowlists. Do not dereference submitted URLs. If a provider supplies a retrieval URL, workers permit only expected hosts/schemes, block private/link-local IP ranges and redirects, cap bytes/time, and validate TLS/content type. |
| Media safety | Stream rather than buffer, set maximum size/duration, detect MIME by bytes, optionally malware-scan temporary objects, store privately encrypted, and issue short-lived signed links. |
| Web | HTTPS/HSTS, CSP, secure cookies, CSRF protection, input schema validation with Zod, output encoding, Helmet, CORS allowlist, dependency scanning, and security headers. |
| Abuse | Per-IP/account/provider limits, CAPTCHA or challenge after suspicious behaviour, concurrent-job caps, quota budgets, bot/WAF protection, audit trails, and anomaly alerts. |
| Logging | Structured redacted logs with request/job/provider IDs. Never log access tokens, authorization codes, signed URLs, raw media bytes, or full PII. |
| Retention | Default temporary object lifetime (e.g. 24 hours, subject to provider terms), automatic storage lifecycle deletion, deletion verification, and documented retention schedule for metadata/audits. |

Perform threat modeling before implementation and before any adapter is enabled. Key threats are unauthorized media access, SSRF, OAuth account takeover, token leakage, insecure direct object reference, queue replay, malware uploads, resource exhaustion, data retention failure, and provider-policy drift.

## 2. Copyright, policy, and legal requirements

- Terms must say users may use ReelGrab only for media they own or are authorized to export, and must comply with platform terms and applicable law.
- Present explicit transfer consent; retain consent version/time and a minimal evidence trail.
- Do not circumvent technological measures, DRM, access controls, watermark choices, or platform download settings.
- Provide an accessible copyright/takedown and privacy contact, intake workflow, case records, and timely disable/delete procedure.
- Publish privacy notice, acceptable-use policy, retention/deletion policy, cookie notice where required, and processor/subprocessor disclosures.
- Obtain legal review for jurisdiction, consumer law, copyright/DMCA-style process, data-protection obligations, cross-border transfers, age requirements, and provider contracts. This document is product/engineering guidance, not legal advice.
- Re-review provider terms, developer policies, permissions, and data-use rules at least quarterly and before each release that changes an adapter.

## 3. Infrastructure and scalability requirements

### Baseline production environment

- Frontend CDN/hosting for Next.js.
- Container or managed runtime for API and separately deployable worker.
- Managed MongoDB with backups, private connectivity, encryption, and monitoring.
- Managed Redis with TLS, persistence appropriate to queue needs, and eviction policy that cannot silently lose critical queue state.
- Private S3-compatible object storage with default encryption, public access blocked, lifecycle rules, signed URL access only, and event/audit logging.
- Managed secrets, centralized logs/metrics/error tracking, WAF/rate limiting, CI/CD with environment separation.

### Scaling controls

- Separate queues by platform and operation; set per-platform concurrency plus global worker limits.
- Enforce file-size and total-byte budgets before and during streaming.
- Use idempotent jobs and a transactional/outbox-style handoff from transfer creation to queueing so API/database/queue failures do not produce lost or duplicate work.
- Use exponential backoff and provider-specific retry classifications; never retry denied-permission or policy failures.
- Lifecycle jobs reconcile `ready`/expired objects and alert on deletion failures.
- Capacity plan using: `daily completed transfers × average bytes × retention days` for storage and `daily completed transfers × average bytes` for transfer/egress. Measure real values before selecting a committed tier.

## 4. Phased implementation roadmap

| Phase | Deliverable | Exit criteria |
| --- | --- | --- |
| 0 — Approval | Approve these documents, choose launch position, legal/provider review owners, success metrics. | Written scope approval; no downloader-by-URL requirement remains. |
| 1 — Foundations | Repo standards, environment validation, CI, auth, Express skeleton, Mongo, Redis/BullMQ, storage, observability, threat model. | Staging deployed; secrets and access controls verified; no provider retrieval. |
| 2 — Product shell | URL inspector, capability registry, consent UX, connection framework, transfer state/status/history, audit and deletion paths. | All blocked/unsupported paths tested; no adapter can enqueue without entitlement. |
| 3 — TikTok approval/integration | Submit app review, implement Data Portability adapter, webhook/poll reconciliation, archive handling, limits, end-to-end test accounts. | TikTok approval obtained; reviewed user flow completes and deletes correctly. |
| 4 — Private beta | Invite-only launch, support/takedown process, dashboards, load/security test, cost measurement, incident runbook. | SLOs and deletion audit meet targets; abuse rate is acceptable. |
| 5 — Meta discovery | Meta review with exact Facebook/Instagram use case; build contract tests only after written/API confirmation. | Each Meta capability has a go/no-go record; unsupported cases remain blocked. |
| 6 — Selective expansion | Enable approved Meta account-admin flows; team features/retention only after separate reviews. | Permissions, policy, reliability, and cost gates pass per capability. |

## 5. Operating costs

Media transfer, not page traffic, is the dominant variable cost. Exact prices change by region/provider and should be confirmed from the selected vendors before commitment.

| Cost category | Driver | Control |
| --- | --- | --- |
| Frontend/API compute | Requests, auth/OAuth callbacks, status polling. | CDN caching, efficient polling, autoscaling, request limits. |
| Worker compute | Concurrent downloads, archive extraction, scanning, retries. | Per-provider concurrency, stream processing, time/byte limits, dead-letter analysis. |
| Object storage | Average file size × transfers × retention days. | Default short retention, lifecycle deletion, user-requested retention only on paid tier. |
| Data egress | Bytes sent from object storage to users; potentially provider-to-worker transfer. | Signed direct downloads, egress-aware storage/CDN choice, quotas; do not proxy downloads through API. |
| MongoDB/Redis | Active users, history/audit volume, queue throughput. | TTL/indexing, paginate history, archive redacted audit data by policy. |
| Security/operations | WAF, logging, monitoring, secrets, backups, scanning, error tracking. | Sampling/redaction, budgets/alerts, choose managed controls appropriate to risk. |
| Human/compliance | Provider app review, legal review, support, takedowns, incident response. | Launch one approved integration first; document procedures and automation. |

Illustrative planning model (not a vendor quote): if average delivered media is 50 MB and 10,000 monthly transfers complete, the service handles roughly 500 GB/month of media delivery plus temporary storage and retry overhead. Add a 25–50% buffer until observed data exists. Set per-user byte caps from day one; unlimited downloads make both abuse and cost unpredictable.

## 6. Monetization options

- **Free trial / limited monthly exports:** one approved platform, low byte/count cap, short retention; useful for validating demand without subsidizing bulk use.
- **Creator subscription:** higher monthly authorized-export count, longer delivery window, account history, and priority processing within provider quotas.
- **Agency/workspace subscription:** multiple seats, client authorization evidence, audit export, role controls, and support SLA. Build only after access-control maturity.
- **Usage-based overage:** charge for counted completed transfer bytes/jobs, with a hard pre-authorized spend limit and clear pricing.
- **Business/API plan:** only after a dedicated compliance/security review; never sell access to arbitrary third-party social-media media.

Do not monetize through advertising attached to exported media, resale of metadata, or incentives to bypass platform restrictions. Align pricing with real variable costs—especially bytes transferred and storage retention—and provider terms.

## 7. Approval checklist

- [ ] Product scope is limited to officially authorized media retrieval/export.
- [ ] TikTok Data Portability is approved as the first integration target, subject to provider approval and region eligibility.
- [ ] Instagram/Facebook remain disabled pending formal Meta feasibility/app-review results.
- [ ] Legal review owns terms, privacy, copyright/takedown, and data-processing decisions.
- [ ] Engineering accepts the recommended stack, folder structure, security baseline, and phased rollout.
- [ ] Finance/product approve an initial per-user transfer/byte budget and monetization experiment.
