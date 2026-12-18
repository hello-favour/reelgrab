# Platform feasibility and authorized providers

## Executive decision

An arbitrary URL is not a technically or policy-valid download authorization for Instagram, Facebook, or TikTok. The approved implementation path is account-connected export/backup only. No scraper, third-party “URL downloader” API, headless browser flow, cookie import, or stream/DRM bypass is acceptable for ReelGrab.

The following assessment is based on official documentation checked on 2026-12-18. Provider approval, geography, account type, media rights, user settings, quotas, and API field availability remain runtime gates.

## Capability matrix

| Platform | Official authorized option | What it can support | Key limitations | MVP status |
| --- | --- | --- | --- | --- |
| TikTok | Data Portability API | Export a consenting user’s data; Posts and Profile data includes posted-video download links. | Requires Login Kit + Data Portability approval/security & privacy review; currently covers EEA/UK users; export is asynchronous and data availability is limited. | Candidate MVP, feature flag off until approved. |
| TikTok | Display API (`video.list`/`video.query`) | View metadata and embed links for a connected user’s public posts. | Returned video fields do not include a general downloadable media URL. It is not a download fallback. | Metadata only, not a retrieval adapter. |
| Facebook | Meta Graph API Video/Page APIs | For eligible videos, Graph API can expose a `source` field; access depends on valid access token and ownership/admin permissions. | `source` access is restricted, Page post endpoint notes source is not returned unless requester is an admin; Reels use distinct edges; app review/permissions may apply. | Discovery/integration spike only. |
| Instagram | Instagram API / Instagram Graph API | Manage/read eligible professional-account media and publish content with approved permissions. | No general official “give me a video file for any public Reel URL” product. Account type, permissions, media rights, and settings constrain media access. | Discovery/integration spike only. |

## Platform details

### TikTok

The TikTok Display API lists a connected user’s public posts and exposes metadata, cover URLs, sharing/embed links, and engagement information; its documented video fields do not contain a raw-download field. It must therefore not be used as a downloader. [TikTok List Videos](https://developers.tiktok.com/docs/en/tiktok-api-v2-video-list) and [Query Videos](https://developers.tiktok.com/docs/en/tiktok-api-v2-video-query) document this limited use.

TikTok’s Data Portability API is the clearest official route for this product category. A user can authorize a transfer, the application requests an export, TikTok signals/publishes readiness, and ReelGrab downloads the archive. The Posts and Profile data type includes a posted-video download link. It requires an approved developer application plus Login Kit and Data Portability scopes. The product page says the data currently covers TikTok users in the EEA and UK; the getting-started guide says approval can take 3–4 weeks and prepared data is available for four days. [Data Portability product](https://developers.tiktok.com/products/data-portability-api/), [getting started](https://developers.tiktok.com/docs/en/data-portability-api-get-started), and [data types](https://developers.tiktok.com/docs/en/data-portability-data-types) are the source of record.

**Adapter decision:** Implement only after TikTok approves the data-portability use case. Restrict it to the export categories and users covered by approval; do not reconstruct individual-video downloads from public URLs. A pasted TikTok URL may help the user find an item inside their export, but it cannot authorize retrieval.

### Facebook

The Meta Graph API Video reference documents a `source` field as a raw playable video URL and says access requires valid Page/User access tokens; videos uploaded by a person or tagged to them require that person’s token and `user_videos` permission. The Page Post reference further says `source` is not returned for Page-owned videos unless the requester is an admin and notes that endpoint does not return Reels. See [Video reference](https://developers.facebook.com/docs/graph-api/reference/video/) and [Page Post reference](https://developers.facebook.com/docs/graph-api/reference/pagepost/).

**Adapter decision:** No Facebook download capability is promised at MVP. Run a Meta app-review/discovery spike with a test Page and written data-use description. Enable only a narrow, documented case where API returns an authorized source for the linked person/admin and the adapter records that entitlement. Never use a visible post URL to resolve a CDN stream outside Graph API.

### Instagram

Meta’s Instagram API with Instagram Login is oriented to professional accounts and approved permissions such as `instagram_business_basic` and `instagram_business_content_publishing`; it is not a public-URL download API. Meta’s changelog describes this login model and permissions. [Instagram API changelog](https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/).

**Adapter decision:** Do not advertise Instagram downloads in the first public MVP. Complete an official Meta feasibility review for the exact account/media fields and eligibility, including copyrighted/licensed-audio and creator download-setting behavior, before implementing. Even if a media URL is returned for an eligible connected account, treat it as short-lived provider output, not as a right to download all public Reels.

## Suitable providers and what they are not

| Provider | Suitable use | Limitation / guardrail |
| --- | --- | --- |
| TikTok Data Portability API | User-authorized export/back-up of covered TikTok account data. | Approval, regional coverage, delayed export, archive handling, and strict privacy/security review. |
| Meta Graph API | Scoped access to eligible, linked Facebook assets where a documented field is returned. | Permission/app-review dependent; does not grant arbitrary public video downloads; Reels and asset types vary. |
| Meta Instagram API | Connected professional-account management/read workflows after approval. | Not a generic public-Reel downloader; exact eligible media retrieval must be validated with Meta. |
| Object-storage provider (S3, Cloudflare R2, GCS, etc.) | Temporary encrypted holding and signed delivery of media already obtained lawfully. | Does not grant rights to retrieve platform media; egress, lifecycle, residency, and malware controls still apply. |

Do not treat generic scraping/aggregation vendors as authorized media providers. A vendor’s technical ability to return a file does not establish platform permission, user authorization, copyright clearance, or DRM compliance. Procurement must require a written basis that covers ReelGrab’s exact use case, data handling, regions, sub-processors, and indemnity; absent that, reject the vendor.

## Provider onboarding checklist

1. Register separate staging and production apps under ReelGrab’s organization.
2. Document the account-connected backup/export use case, UX, consent, deletion/retention, security controls, and support contacts.
3. Request only the minimum scopes; obtain platform review before enabling a capability.
4. Verify OAuth redirect URIs, webhook signatures (if used), rate limits, data regions, user geography, terms, and required legal pages.
5. Build contract tests using provider sandbox/test accounts; test revoked tokens, denied consent, private media, expired media URLs, and quota exhaustion.
6. Keep each platform switch disabled until legal, product, and engineering sign-off.

## Go/no-go gates

| Gate | Go condition | No-go action |
| --- | --- | --- |
| Policy | Provider’s written/API terms support the exact user-authorized export workflow. | Keep adapter unavailable. |
| App review | Required app, scopes, and data-use review are approved. | Do not ask users to connect or suggest support. |
| Rights | User/account relationship and provider response establish eligibility. | Return `not_authorized`; never attempt fallback extraction. |
| Technical | Stable documented endpoint returns approved media/export with bounded size and expiry. | Ship metadata/connection only, or remove capability. |
| Privacy | Storage, retention, deletion, and region handling meet provider commitments and applicable law. | Do not process media. |
