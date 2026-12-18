# Product requirements document

## 1. Product summary

ReelGrab is a web application that helps a person export or download videos from Instagram, Facebook, and TikTok **only when that person has the required rights and the platform provides an authorized transfer path**. It is a media-backup/export tool, not a tool for copying arbitrary public posts.

The product accepts a supported platform URL to identify the requested item, then requires the applicable account connection and user consent. It never asks for social-network passwords, private cookies, copied access tokens, or browser sessions.

## 2. Problem and target users

Creators, social-media managers, and agencies need a reliable archive of their own published short-form video. Native export flows vary by platform, and a single, transparent download history is useful for account owners.

Primary users:

- Independent creators backing up their own posts.
- Social-media managers with admin access to a client Page or professional account.
- Agencies operating under an explicit client authorization.

Out of scope users are people seeking copies of another person’s content without platform-supported authority.

## 3. Product principles

- Permission before convenience: a URL is a locator, not proof of rights.
- Official paths only: use provider OAuth, approved data portability/export APIs, or first-party account-management APIs.
- Honest availability: show “not supported through authorized access” rather than a misleading download button.
- Minimal retention: transfer the requested media, provide an expiring download link, then delete it unless the user explicitly chooses archival storage.
- Explainable operation: every transfer records its source, authorization basis, expiry, and outcome.

## 4. Goals and success measures

| Goal | Initial measurable target |
| --- | --- |
| Safe, authorized retrieval | 100% of completed transfers have a recorded adapter, account connection, and authorization evidence. |
| Clear UX | At least 90% of unsupported submissions receive a specific actionable reason. |
| Reliable delivery | At least 95% of provider-accepted jobs reach a terminal status without manual intervention. |
| Privacy | Temporary media is removed on expiry; deletion jobs are monitored and auditable. |
| Product fit | Track connected accounts, completed exports, repeat use, and support tickets—never store unnecessary media metadata. |

## 5. MVP scope

### Included

- Paste-and-validate an Instagram, Facebook, or TikTok URL.
- Detect platform and normalize a canonical URL without fetching the supplied URL server-side.
- Explain capabilities and eligibility before starting a transfer.
- OAuth account connection for platforms whose approved integration requires it.
- TikTok Data Portability transfer for the user’s own posts/profile where the provider approves the app and the user/region is eligible.
- A transfer queue, status page, cancellation, short-lived signed delivery URL, and transfer history.
- Consent checkbox affirming ownership or authority, terms, privacy notice, and a copyright/takedown contact.
- Administrative observability, provider feature flags, audit events, abuse controls, and data deletion.

### Explicitly excluded

- Downloading an arbitrary public post from only its URL.
- Private, friends-only, age-gated, deleted, geographically blocked, or otherwise inaccessible content.
- Circumventing authentication, paywalls, access controls, robots controls, rate limits, watermarks, DRM, or platform download settings.
- Collecting passwords/cookies, reverse-engineering private endpoints, browser automation to extract streams, or converting protected streams.
- Audio-only extraction, watermark removal, bulk harvesting, reposting, editing, or publishing to a platform.
- Native mobile applications, team workspace management, billing, long-term archive storage, and webhooks for customers.

## 6. MVP user journey

1. The visitor pastes a URL. The browser validates its shape and ReelGrab identifies the provider.
2. The API reports whether an approved adapter could ever service this URL and what account connection/consent is needed.
3. The visitor connects the matching provider account by OAuth and gives the required consent. No credentials are passed through ReelGrab.
4. The user affirms they own the content or are authorized to export it, then creates a transfer request.
5. A worker calls only the provider’s approved export/API. If the provider returns authorized media, it is streamed to temporary object storage after limits and content-type checks.
6. ReelGrab scans the transfer result, makes a short-lived signed link, displays expiry, and deletes temporary media when it expires.
7. If eligibility is missing or the provider denies access, no media is retrieved; the UI explains the next legitimate option.

## 7. Future features, gated by policy review

| Feature | Preconditions |
| --- | --- |
| Meta-owned/account-admin video export | Written confirmation of eligible Graph API fields, required permissions, app review, and data-use compliance. |
| Multi-item account archive | Provider allows scoped listing/export; quotas, consent, and deletion policy are approved. |
| Agency workspaces | Organization roles, verified client authorization, audit export, and paid-plan design. |
| User-selected retention/archive | Encryption, storage-region options, lifecycle controls, DPA and payment/billing support. |
| Re-export to a user’s destination | Storage-provider authorization and a separate rights/publishing review. |
| Notifications and webhooks | Account authentication, replay protection, and per-workspace delivery controls. |

## 8. Functional requirements

- Validate exact supported hostnames and path formats; reject redirects, URL shorteners, embedded credentials, and unrecognized domains.
- Maintain a provider capability registry so enabled operations are explicit rather than inferred from URL visibility.
- Require login before a transfer is created. Anonymous visitors may validate a URL but cannot retrieve media.
- Require a connected account whose provider-scoped identity matches the requested resource or is recognized as an eligible administrator.
- Require a checkbox statement: “I own this media or have authority to export it, and will use it lawfully.” Store the statement version and timestamp.
- Show status transitions: `queued`, `awaiting_provider`, `processing`, `ready`, `failed`, `cancelled`, and `expired`.
- Deliver a time-limited, single-purpose download URL; never proxy an unbounded remote media URL to the browser.
- Offer self-service deletion of history and a documented privacy/copyright request channel.
- Keep an immutable audit trail of access and policy decisions, excluding secrets and full provider response bodies.

## 9. Acceptance criteria for release

- A URL from each stated platform gets a deterministic platform/unsupported response without server-side fetching of that URL.
- A completed transfer is possible only through a configured official adapter and a valid linked account.
- Permission, provider eligibility, file-size/type limits, and consent are checked before any media fetch.
- Unsupported/private/DRM-restricted resources cannot enter the fetch or queue path.
- A signed delivery URL expires and the associated temporary object is deleted on schedule.
- The audit log lets an operator reconstruct who requested a transfer, through which adapter, under which policy version, and what terminal status occurred.
- Security, abuse, deletion, and provider error tests described in the roadmap pass before production.
