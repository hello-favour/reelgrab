# ReelGrab planning documents

These documents define the product and architecture before implementation. They are intentionally conservative: ReelGrab must only retrieve media through a platform-approved, user-authorized route. A pasted public URL by itself is **not** permission to download it.

| Document | Purpose |
| --- | --- |
| [01-product-requirements.md](01-product-requirements.md) | Problem, users, scope, MVP, and future product direction. |
| [02-technical-architecture.md](02-technical-architecture.md) | System design, component responsibilities, data model, folders, and scaling path. |
| [03-platform-feasibility-and-providers.md](03-platform-feasibility-and-providers.md) | Platform-by-platform feasibility, official retrieval routes, providers, and go/no-go decision. |
| [04-rest-api-contracts.md](04-rest-api-contracts.md) | Versioned REST surface, request/response contracts, states, and errors. |
| [05-security-operations-roadmap-and-economics.md](05-security-operations-roadmap-and-economics.md) | Security, copyright, operations, delivery phases, cost drivers, and monetization. |

## Decision required before implementation

Approve one of these product positions:

1. **Recommended launch:** an account-connected media backup/export product. It supports only media the signed-in user owns or administers, where an official platform API/export grants access.
2. **URL-only public downloader:** do not build this position. The examined official APIs do not authorize general retrieval from arbitrary Instagram, Facebook, or TikTok URLs, and implementing it through scraping, session reuse, authentication bypass, or DRM circumvention is out of scope.

The MVP should initially launch with the TikTok Data Portability integration only after approval, plus a clear “not available through authorized access” result for the other pasted URLs. Facebook and Instagram adapters remain feature-gated until Meta confirms the exact production permissions and fields for ReelGrab's reviewed use case.

Platform rules and APIs change frequently. The feasibility review was prepared on 2026-12-18 and must be revalidated during each provider-app review and before production release.
