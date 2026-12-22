# Free-Tier Stack and Budget Plan

**Research checked:** 23 December 2026. Provider free tiers, terms, limits and availability change. Recheck linked official pages before account creation and before every release.

## Objective

Deliver a credible, demonstrable ApkayA Rewards web platform while keeping initial recurring infrastructure spend as close to **$0** as practical. Free tiers are for development, demos and controlled pilots only. They are not a promise of production-grade uptime, security support, regulatory approval or unlimited capacity.

## Recommended demo architecture

| Layer | Initial candidate | Why | Constraints / decision |
|---|---|---|---|
| Frontend | Cloudflare Pages | Static React/Vite hosting, automatic deployments and provider subdomain | Preferred demo host; check Pages build/file limits and terms |
| Backend API | Render Free Web Service for NestJS demo, or a separately designed Cloudflare Worker API | Render can run a conventional Node/Nest service; Workers are useful for small edge/serverless APIs | Render sleeps after 15 minutes idle and cold starts can take about a minute; ephemeral filesystem; free tier explicitly not for production. Workers require adapting architecture/runtime, not a drop-in NestJS host |
| Database | Neon Free PostgreSQL | Managed Postgres with a free allowance suitable for early prototype | 1 GB storage/project, 100 CU-hours/project/month and 5 GB public egress/project; scale-to-zero after inactivity; limited restore/monitoring history |
| Object storage | Cloudflare R2 Free | Private object storage for non-sensitive demo assets | 10 GB-month storage, 1M Class A and 10M Class B operations in published free tier; monitor usage |
| DNS / TLS / edge protection | Cloudflare Free | DNS, TLS, basic edge services and Turnstile | Configure DNS correctly; do not assume free plan equals managed security operations |
| Email | Resend Free | Low-volume verification and transactional email during testing | 3,000 emails/month, 100/day and 3 domains per current pricing page; domain verification required |
| Bot protection | Cloudflare Turnstile | CAPTCHA alternative for signup/login/recovery forms | Public site key in client; secret server-side; backend Siteverify required |
| CI | GitHub Actions | Existing repository build workflow | Monitor included minutes/storage and use protected secrets |
| Error monitoring | Sentry Free candidate | Capture frontend/backend errors | Check event quotas, retention and data scrubbing before enabling |
| Analytics | PostHog Free candidate | Product usage in demo | Confirm current event limits, hosting region and privacy settings |
| Blockchain RPC | Alchemy Free candidate | Testnet/read-only chain development | Pricing currently advertises 30M compute units/month and 15 requests/second; quotas are shared by account and subject to fair-use terms |
| Trading sandbox | Binance Spot Testnet | Demonstrate exchange API adapter and simulated orders | Virtual funds only; testnet is not a live brokerage account and not proof of permission to offer trading in the Philippines |
| Domain | Cloudflare Pages `*.pages.dev` subdomain | Free demo URL | Use this first; later purchase a branded domain. A free subdomain is not ownership of a custom domain |

## Hosting choices and important exclusions

### Cloudflare Pages — recommended frontend

- Use the provider subdomain for the first partner demo.
- Keep the Vite frontend static; route API calls to a separate backend hostname.
- Free Pages documentation currently lists 500 builds/month, one concurrent build, 20-minute build timeout and up to 100 custom domains per project. Check current limits before depending on them.
- Static asset requests and Pages Functions have different billing/limit behavior. Avoid invoking a Function for every static asset unless necessary.

Official references:
- https://developers.cloudflare.com/pages/platform/limits/
- https://developers.cloudflare.com/pages/functions/routing/
- https://www.cloudflare.com/plans/developer-platform/

### Render Free — optional NestJS demo backend

- Suitable for a temporary, low-traffic demo API if the team accepts cold starts.
- Free web services spin down after 15 minutes without inbound traffic; a waking service can take about a minute.
- Local filesystem changes are lost on redeploy/restart; use external database/object storage.
- Render explicitly says free instances should not be used for production applications.
- Do not run financial settlement, wallet custody, production auth or critical scheduled jobs on this free instance.

Official reference: https://render.com/docs/free

### Neon Free — recommended demo database

Current official plan documentation lists:
- 100 projects.
- 10 branches/project.
- 100 compute-unit hours/project/month.
- 1 GB Postgres storage/project (up to 20 GB total across projects).
- 5 GB public network transfer/project/month.
- Compute suspends after inactivity and free plan has limited restore/monitoring history.

Use it for demo data only. For a production financial ledger, select a paid managed database with suitable backups, restore guarantees, monitoring, access controls and support.

Official reference: https://neon.com/docs/introduction/plans

### Cloudflare R2 — optional demo object storage

Published free allowance currently includes 10 GB-month storage, 1 million Class A operations and 10 million Class B operations monthly. Additional use is billed. Never make user-uploaded identity documents public; use private buckets and short-lived signed URLs.

Official reference: https://www.cloudflare.com/plans/developer-platform/

### Free hosting that should not be selected for the commercial product

- **Vercel Hobby:** free, but its terms restrict Hobby use to personal/non-commercial use. Do not use it as the commercial ApkayA host without an eligible plan.
- **GitHub Pages:** suitable for project documentation and static project pages, but GitHub says Pages is not intended or permitted as free hosting for an online business, e-commerce site or SaaS primarily facilitating commercial transactions. Do not host the actual ApkayA product there.
- **Render Free:** explicitly for preview/testing, not production.
- **Any free host:** do not treat it as a financial-services platform or assume an SLA.

References:
- https://vercel.com/legal/terms
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://render.com/docs/free

## Domain plan

1. Demo stage: use the free Cloudflare Pages hostname (for example, `apkaya-rewards.pages.dev`, if available).
2. Partner-validation stage: purchase one brand domain when a partner demo justifies it. Keep domain registrar ownership in the company account with MFA and auto-renewal.
3. Production: configure DNS, TLS, SPF, DKIM, DMARC, subdomains for web/API/status/support and domain verification.
4. Do not use a random free domain registrar or disposable domain for payment/KYC onboarding.

A current Porkbun price page lists .com registrations from $11.81 USD (price may change and excludes any applicable tax). Free subdomains are enough for an initial demo; a credible company-owned .com domain is a small but real cost.

Reference: https://porkbun.com/products/domains/com

## Estimated monthly cash spend

| Stage | Target spend | What is included |
|---|---:|---|
| Local development | $0 | Local services, mock adapters, synthetic data |
| Hosted clickable demo | $0 | Free Pages, Render demo API, Neon, R2 within limits, Resend free quota |
| Partner demo with branded domain | Domain registration/renewal only | Above stack plus purchased domain |
| Controlled public beta | Budget required | Paid database/hosting, backups, monitoring, email, support and security review |
| Real money / custody / trading | Not a $0 project | Provider fees, legal/compliance, audits, security, insurance/reserves and operational support may apply |

A free tier can reduce infrastructure bills; it cannot make a regulated financial product free to operate.

## Budget guardrails

- Create provider billing alerts and usage caps where available.
- Do not attach a payment card to a provider unless the owner understands auto-billing and overage behavior.
- Disable paid add-ons and automatic upgrades unless explicitly approved.
- Set a monthly budget owner and review usage weekly.
- Keep a provider exit plan and export strategy.
- Never promise partners the platform can remain free after launch.

## Demo readiness acceptance

- Public HTTPS frontend and branded product walkthrough.
- API deployed separately, with health endpoint and no secrets exposed.
- Database schema/migrations reproducible from source.
- Seeded synthetic demo accounts and data; no real customer PII.
- Auth, admin RBAC, reward ledger and sandbox wallet demonstrable.
- Test payment and test trading adapters clearly marked simulated.
- Error monitoring and logs scrub secrets/PII.
- All disabled production capabilities visibly labeled as unavailable.
- Architecture and cost/scale triggers documented.
