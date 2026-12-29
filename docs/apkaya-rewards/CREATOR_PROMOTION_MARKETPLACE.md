# Creator Promotion Marketplace

**Status:** Proposed product direction; implementation must remain disabled until policy, legal, moderation, payments and abuse controls are approved.

## Product intent

Add an in-app marketplace where creators can purchase clearly disclosed promotional placement for their original video content. ApkayA sells exposure inside the ApkayA application; it does not sell or guarantee YouTube views, subscribers, likes, comments, shares, watch time, ad impressions, monetization or ranking outcomes.

The marketplace is a creator-discovery and advertising product, not an engagement exchange.

## Non-negotiable platform boundary

The product MUST NOT offer, arrange, facilitate, reward, exchange, guarantee, estimate, or report purchased or incentivized YouTube engagement. Prohibited campaign objectives and task types include:

- Buying, selling, exchanging, or guaranteeing subscribers.
- Buying, selling, exchanging, or guaranteeing views, watch time, likes, comments, shares, saves, or any other YouTube metric.
- Paying ApkayA users with points, redeemable rewards, cash, tokens, discounts, entries, or other consideration to watch YouTube videos or interact with YouTube content.
- Sub4sub, view-for-view, like-for-like, comment-for-comment, watch-time exchanges, engagement groups, bot traffic, autoplay, forced playback, misleading links, or traffic-routing schemes.
- Requiring users to subscribe, like, comment, share, or watch before they can claim any ApkayA benefit.
- Selling campaign packages expressed as YouTube metric targets or implying that campaign spend buys YouTube metrics.

Do not build a “watch YouTube for credits” task. A user may choose to open a creator's video, but that voluntary choice is not a reward-eligible event and must not be tracked as a paid engagement conversion.

These restrictions apply to every surface, campaign configuration, API, admin tool, partner integration, promotion copy, support workflow and future mobile client.

## MVP: Sponsored Creator Discovery

### Creator journey

1. Creator registers or uses an existing verified ApkayA account.
2. Creator submits a promotion request containing campaign name and discovery-only objective, destination URL, creator-provided title/description/thumbnail/channel display name, target countries/language, schedule, requested ApkayA placement/budget, rights declaration and policy acceptance.
3. Campaign enters PENDING_REVIEW; no public placement or billing capture occurs before approval.
4. Moderator checks destination URL, content, rights, restricted categories, deceptive claims and prohibited engagement language.
5. Approved campaign is funded through an approved payment method in a later phase; MVP may use sandbox/demo budget only.
6. Campaign runs in ApkayA-owned promotional inventory with explicit Sponsored disclosure.
7. Creator sees ApkayA delivery reporting only, such as placements served within ApkayA and campaign spend. Do not describe this as YouTube views, YouTube reach, watch time, subscriber conversion or verified YouTube engagement.

### Viewer journey

- Browse clearly labeled sponsored creator cards in an ApkayA-owned discovery surface.
- See advertiser identity, campaign disclosure and a concise content description.
- Choose whether to open the destination link.
- No forced playback, autoplay, reward, points, redemption, leaderboard, streak or mission progress is tied to opening, watching or interacting with the YouTube destination.
- Provide a report action and an accessible way to hide or dismiss promotional content.

### Admin journey

- Review, approve, reject, pause and terminate campaigns.
- Inspect creator account, submitted assets, destination URL, declared rights and review reason.
- Maintain country/category restrictions and placement availability.
- View spend, delivery and refund/credit status from ApkayA's own campaign system.
- Record every decision in the append-only audit log.
- Escalate repeat policy evasion and preserve proportionate evidence under the retention policy.

## Technical architecture proposal

### Domain objects (future implementation)

- CreatorProfile: user ID, public display name, optional creator verification state, status and timestamps. Do not collect YouTube passwords.
- PromotionCampaign: creator ID, title, description, destination URL, objective fixed to DISCOVERY, campaign status, country/language targeting, schedule, budget and currency, spend cap, created/updated timestamps.
- PromotionCreative: creator-supplied image, text, destination URL, rights declaration, moderation state and immutable version reference.
- PromotionReview: reviewer, decision, reason, policy checklist version, timestamps and appeal reference.
- PromotionDelivery: ApkayA placement inventory, impression event ID, deduplication key, placement and timestamp. This is an ApkayA delivery record, not a YouTube view.
- PromotionBudgetLedger: append-only reservations, charges, refunds and adjustments with idempotency keys; never reuse the user reward-points ledger as advertiser cash accounting.
- PromotionReport: aggregate ApkayA campaign delivery and spend, not creator-platform engagement.

### API surface (future, subject to design review)

- Creator: POST/GET /creator/promotions, GET /creator/promotions/:id, POST /creator/promotions/:id/submit.
- Public discovery: GET /promotions/discovery.
- Admin: GET /admin/promotions, GET /admin/promotions/:id, POST /admin/promotions/:id/approve, /reject, /pause, /resume.
- Reports: GET /creator/promotions/:id/report.

All routes require server-side ownership checks, strict DTO validation, rate limits, pagination, idempotency for financial mutations, audit events and explicit country/feature-flag gates. A creator may only read or modify their own drafts. Approval must be performed by a separate authorized moderator. Campaign status transitions must use conditional updates to prevent stale concurrent approvals.

### Initial YouTube integration stance

For the first MVP, do not request YouTube OAuth scopes and do not ingest YouTube Analytics or channel metrics. Accept a submitted destination URL and creator-provided promotional metadata, then open the destination on YouTube through a normal external link. Validate URL host and path strictly; reject shorteners, redirects, non-YouTube destinations and unsupported URL formats. Reviewers must be able to open and inspect the submitted destination before approval.

Any future YouTube Data API or OAuth integration requires a separate policy review, least-privilege scope review, user-consent and data-deletion design, API quota plan, attribution requirements and compliance audit assessment. Linking a channel must never be used to automate engagement or unlock paid engagement actions.

## Abuse and fraud controls

1. URL validation: allow only approved canonical YouTube hostnames and supported video/channel URL patterns; normalize before storage; reject credentials, non-HTTPS, IP literals, redirects and URL shorteners.
2. Creative safety: scan uploads, restrict file types/size, strip metadata, use malware scanning and store immutable reviewed versions.
3. Moderation: human pre-approval; prohibited-content taxonomy; repeat-offender controls; appeal and escalation process.
4. Disclosure: persistent Sponsored label and clear advertiser identity; no disguised editorial recommendations.
5. Budget integrity: reserve campaign funds before serving, enforce immutable spend caps, atomic debit/reservation, idempotent delivery billing and a defined refund policy.
6. Delivery integrity: server-issued event IDs, deduplication, bot filtering for ApkayA inventory, rate limits, device/account velocity checks and anomaly review. Do not convert these events into YouTube metrics.
7. Account integrity: verified email, account age/velocity signals, risk-based holds and manual review. Avoid invasive device fingerprinting unless separately justified and disclosed.
8. Policy evasion: scan copy and destination pages for subscriber/view-selling claims, sub4sub, engagement exchange, fake traffic and misleading guarantees; block, suspend and escalate.
9. Financial separation: advertiser funds, campaign liabilities, non-redeemable reward points and redeemable rewards must remain separate ledgers and legal balances.
10. Operational controls: country-level availability, category exclusions, campaign pause/kill switch, incident queue, audit export, support escalation and documented retention.

No control can guarantee that a determined actor will never attempt abuse. The design goal is layered prevention, detection, containment, auditability and a rapid pause mechanism; production readiness requires adversarial testing.

## Privacy and compliance

- Publish clear creator and viewer notices describing data collection, campaign delivery measurements, retention and complaint handling.
- Collect only what is required to operate and moderate campaigns.
- Do not collect YouTube account passwords or session cookies.
- Do not infer or publish creator audience demographics, viewer identities, watch history, watch time, YouTube Analytics, subscriber conversion or channel quality scores.
- Establish country, age, advertising category, consumer protection, tax, sanctions and payment-provider approval before commercial launch.
- Obtain qualified legal review for each initial launch jurisdiction and the advertiser/marketplace contracting model.
- Ensure creator-submitted assets and video content are licensed for the promotional use requested.

## Phased rollout

1. Phase 0 — policy and UX specification: finalize permitted inventory, ad disclosure, content policy, moderation checklist, budget/refund rules and country restrictions. Keep all flags off.
2. Phase 1 — internal sandbox: create campaign drafts, manual moderation, simulated budgets and admin audit workflow. No real payments and no public user rewards.
3. Phase 2 — closed creator pilot: a small allowlist of creators, manually approved campaigns, fixed ApkayA placement inventory and capped test budgets.
4. Phase 3 — limited commercial launch: only after legal/provider approval, reserve/ledger reconciliation, moderation staffing, incident response and independent security review.
5. Phase 4 — optional API integration: evaluate YouTube API/OAuth only after a separate policy and privacy review. No engagement incentives at any stage.

## Acceptance criteria

- No campaign objective or task can represent a purchased YouTube metric.
- No user reward event can be emitted from YouTube playback, view, subscribe, like, comment, share or watch-time signals.
- Every campaign is explicitly sponsored and manually approved before serving.
- Destination URL validation rejects malformed, redirected and unsupported links.
- Campaign budgets cannot overspend under concurrent delivery.
- Creator ownership and admin permissions are enforced server-side.
- Campaign changes and moderation decisions are auditable and reason-required.
- A global and per-country kill switch can stop campaign delivery immediately.
- Campaign reporting distinguishes ApkayA inventory delivery from YouTube metrics and never claims that ApkayA delivery equals YouTube engagement.
- Policy review, legal review, privacy assessment, security review and abuse simulation are signed off before production.

## Official policy references

- YouTube Fake Engagement policy: https://support.google.com/youtube/answer/3399767
- YouTube API Services Developer Policies — Playback Integrity and commercial use: https://developers.google.com/youtube/terms/developer-policies
- YouTube Spam policy: https://support.google.com/youtube/answer/2801973

These documents are living policies. Re-check them before each release and before enabling any YouTube API or OAuth capability.

## Implemented API foundation — creator submissions and moderation

The current backend milestone adds a gated campaign-intake workflow. This is not yet a public ad marketplace and does not deliver sponsored placements.

### Creator API

- `POST /api/v1/creator/promotions` — create a draft. Requires an authenticated, active, email-verified standard USER account, explicit rights confirmation and explicit acceptance of the promotion policy.
- `GET /api/v1/creator/promotions` — list only the authenticated creator's campaigns.
- `GET /api/v1/creator/promotions/:campaignId` — read only the creator's own campaign.
- `PATCH /api/v1/creator/promotions/:campaignId` — edit only DRAFT or REJECTED campaigns; ownership is checked server-side.
- `POST /api/v1/creator/promotions/:campaignId/submit` — move a draft or rejected campaign into PENDING_REVIEW after server-side policy/rights checks.

### Admin moderation API

- `GET /api/v1/admin/promotions?limit=&cursor=` — cursor-paginated manual-review queue.
- `POST /api/v1/admin/promotions/:campaignId/approve` — approve a campaign pending review.
- `POST /api/v1/admin/promotions/:campaignId/reject` — reject with a required reason.
- `POST /api/v1/admin/promotions/:campaignId/pause` — pause an approved campaign with a required reason.

Admin routes require ADMIN or SUPER_ADMIN. A creator cannot review their own campaign. Status changes use conditional writes and append administrator audit records.

### Technical and policy limits in this milestone

- Only HTTPS YouTube video, Shorts, live and channel URL patterns are accepted; accepted video links are normalized to a canonical YouTube watch URL. Shorteners and other domains are rejected.
- Creator metadata and target countries are stored; no thumbnail upload, creator payouts, advertiser billing, campaign budget, public discovery feed, impressions, playback tracking, YouTube OAuth, YouTube API, YouTube Analytics or reward integration is implemented.
- Approval is a moderation decision only; it does not publish or serve an ad. Campaign delivery remains unavailable until separate placement inventory, ad disclosures, budget ledger, kill switch, legal review and operational controls are implemented.
- The campaign record has no field for YouTube views, subscribers, likes, comments, shares or watch time. No reward or task event is generated by viewing or interacting with the YouTube destination.



## Creator Studio and Admin moderation UI — implementation branch

The web client has a proposed Promotions workspace in [PR #24](https://github.com/ApkayA-Inc/ApkayA-Rewards/pull/24), branch `feat/creator-promotion-workspace-ui`:

- Standard USER accounts can create campaign drafts, edit DRAFT/REJECTED campaigns, review their own submission status and submit drafts for manual review.
- The form captures title, channel display name, YouTube destination, description, country targeting, language, optional schedule, content-rights confirmation and promotion-policy acceptance.
- ADMIN/SUPER_ADMIN accounts see a cursor-paginated pending-review queue and can approve or reject with a required reason.
- The UI labels approval as moderation only; it does not imply publication or campaign delivery.
- The interface contains no purchase of YouTube views/subscribers, no reward-for-watch task, no playback tracking, no creator billing or payout flow, and no public discovery inventory.

**Branch verification:** not yet build-verified or browser-tested. API behavior, Prisma migration and service tests remain subject to the verification gates above. The moderation UI currently covers pending approvals/rejections; pausing already-approved campaigns is not surfaced in this queue because the current list endpoint returns pending campaigns only.
