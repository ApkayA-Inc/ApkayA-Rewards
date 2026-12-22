# Advertising and Reward Network Policy

**Status:** Candidate research. No ad network is approved or connected. Network rules and country/app eligibility must be checked before integration and rechecked at release.

## Product rule

Do not design the reward economy around ad revenue that has not been approved or earned. Reward points must be funded from a defined campaign budget or verified provider revenue. Never issue cash-equivalent rewards merely because a client reports that an ad was watched.

## Candidate networks

### Google AdMob

- Mature mobile advertising platform with rewarded ad formats.
- Requires app registration, SDK integration, ad unit configuration, app readiness and policy compliance.
- Use test ad units during development. Never click live ads or encourage users to click ads.
- Google rewarded-ad policy permits indirect/non-monetary rewards subject to requirements such as non-transferability and no direct conversion into cash/crypto/gift cards.
- Do not offer cryptocurrency, cash, gift cards or transferable value as the reward for watching a Google-served rewarded ad.
- For ApkayA MVP, only consider non-transferable, non-redeemable in-app points, cosmetic items, game energy or similar permitted rewards, after policy review.

Official policy: https://support.google.com/admob/answer/7313578

### Unity LevelPlay

- Candidate for a later native mobile/game release and ad mediation.
- Unity documentation says self-service accounts can be created, apps and ad units configured, and SDK integrated.
- Live serving still depends on app setup, supported network onboarding, policy compliance and each network's approval.
- Do not assume a free developer account guarantees ad fill or revenue.

Official onboarding: https://docs.unity.com/en-us/grow/levelplay/platform/get-started/create-account

## Ad formats and MVP approach

| Format | MVP position | Reason |
|---|---|---|
| Rewarded video | Test ads only initially; production only for approved non-cash, non-transferable rewards | Explicit opt-in and provider policy controls |
| Banner | Optional later | UX and consent considerations |
| Interstitial | Defer | Avoid disrupting core tasks and misleading reward prompts |
| Offerwall / paid tasks | Defer pending individual provider review | Incentivized traffic, fraud and payout restrictions vary widely |
| Sponsored missions | Preferred longer-term alternative | Direct sponsor contract can define verified actions, budgets and rewards |

## Server-side reward verification

- Use provider server-side verification/callbacks where supported.
- Verify callback signatures and source, timestamp, event ID, app ID, ad unit and reward amount.
- Use idempotency so a callback can credit at most once.
- Store raw callback metadata with a privacy/retention policy; never store unnecessary device identifiers.
- Credit rewards only after trusted verification, not from a client-side “ad completed” callback alone.
- Apply daily caps, account/device abuse checks, velocity limits and campaign budget limits.
- Reverse or freeze suspicious credits according to published terms and fair appeal process.
- Keep provider revenue, reward liability and user points in separate ledger accounts.
- Do not ask users to click ads, click their own ads, or guarantee ad views/fill.

## Demo and launch checklist

- Use network test ads or a mock ad provider in local/demo environments.
- Make clear that test ads generate no revenue.
- App is correctly registered with the ad provider and package/bundle IDs match.
- Privacy disclosures, consent flow, age treatment, app-ads.txt where required, and data safety declarations are complete.
- Confirm incentivized/rewarded format is allowed for the actual reward and user geography.
- Configure production callbacks, signature verification, budgets, fraud monitoring and support.
- Verify that no user reward can exceed the campaign's funded budget.

## Economy separation

The following balances must remain separate:
- Non-redeemable promotional points.
- Game-only currency/items.
- Sponsor-funded campaign rewards.
- Cash/fiat balances.
- Crypto assets or tokens.
- Trading account assets and P&L.

Never label one balance as another. Never imply that game points or simulated balances are cash or cryptocurrency.
