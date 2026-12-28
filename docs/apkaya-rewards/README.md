# ApkayA Rewards Documentation

This is the primary product and engineering documentation section for ApkayA Rewards. It is intended to be the source of truth for the product owner, developers, AI coding agents, technical partners and maintainers.

## Start here

For a new developer or AI coding agent, read [AI Developer Handoff](AI_DEVELOPER_HANDOFF.md) first. Then read the [Repository Audit](REPOSITORY_AUDIT.md), [Product Decisions](PRODUCT_DECISIONS.md), [Open Decisions Register](OPEN_DECISIONS_REGISTER.md), [International Business and Financial Model](INTERNATIONAL_BUSINESS_AND_FINANCIAL_MODEL.md), [Delivery Master Plan](DELIVERY_MASTER_PLAN.md), and [MVP Scope and Acceptance Criteria](MVP_SCOPE_AND_ACCEPTANCE.md).

## Documentation map

### Build and developer setup
- [Admin User Management](ADMIN_USER_MANAGEMENT.md)
- [Astryx UI Integration](ASTRYX_UI_INTEGRATION.md)
- [Local Development Setup](LOCAL_DEVELOPMENT_SETUP.md)
- [Backend and API Implementation](BACKEND_AND_API_IMPLEMENTATION.md)
- [API Contracts and Webhooks](API_CONTRACTS_AND_WEBHOOKS.md)
- [Environment Variable Registry](ENVIRONMENT_VARIABLES.md)
- [API Keys and Provider Credential Setup](API_KEYS_AND_CREDENTIAL_SETUP.md)
- [Free-Tier Stack and Budget Plan](FREE_TIER_STACK_AND_BUDGET.md)

### Product and architecture
- [Product Specification](PRODUCT_SPEC.md)
- [Product Decisions](PRODUCT_DECISIONS.md)
- [Open Decisions Register](OPEN_DECISIONS_REGISTER.md)
- [International Business and Financial Model](INTERNATIONAL_BUSINESS_AND_FINANCIAL_MODEL.md)
- [Technical Architecture](ARCHITECTURE.md)
- [Data Model](DATA_MODEL.md)
- [Admin Configuration](ADMIN_CONFIGURATION.md)
- [Design System](DESIGN_SYSTEM.md)
- [Roadmap](ROADMAP.md)

### Integrations, money and operations
- [External Integrations and Provider Catalog](INTEGRATIONS_AND_PROVIDER_CATALOG.md)
- [Wallet, Ledger and Reconciliation](WALLET_LEDGER_AND_RECONCILIATION.md)
- [Wallet Connectivity and Credentials](WALLET_CONNECTIVITY_AND_CREDENTIALS.md)
- [Rewards Engine and Non-Redeemable Points Ledger](REWARDS_ENGINE_AND_POINTS_LEDGER.md)
- [Rewards, Advertising and Fraud Controls](REWARDS_ADVERTISING_AND_FRAUD.md)
- [Advertising and Reward Network Policy](ADS_AND_REWARD_NETWORK_POLICY.md)
- [Data Privacy and Retention](DATA_PRIVACY_AND_RETENTION.md)
- [Security and Compliance](SECURITY_COMPLIANCE.md)
- [QA, Security and Release Plan](QA_SECURITY_AND_RELEASE_PLAN.md)
- [Deployment, Operations and Disaster Recovery](DEPLOYMENT_OPERATIONS_AND_DISASTER_RECOVERY.md)

### Future capabilities
- [Trading Integration and Paper Trading](TRADING_INTEGRATION_AND_PAPER_TRADING.md)
- [Mining, Blockchain and APKYA Technical Plan](MINING_BLOCKCHAIN_AND_APKYA.md)
- [Mobile and Game Technical Plan](MOBILE_AND_GAME_TECHNICAL_PLAN.md)
- [Episodes and Gamification Plan](EPISODES_AND_GAMIFICATION_PLAN.md)
- [Creator Promotion Marketplace](CREATOR_PROMOTION_MARKETPLACE.md)

See [SUMMARY.md](SUMMARY.md) for the complete table of contents.

## How to interpret this documentation

Every document must distinguish:
1. **Confirmed requirements** — explicitly agreed product behavior.
2. **Proposals** — recommended architecture, frameworks or vendors awaiting approval.
3. **Open decisions** — items that block a responsible implementation or launch.
4. **Implemented behavior** — verified in source code and tests, with evidence.

The documentation describes the intended product and staged delivery plan. It does not imply that payments, custody, mining, token issuance, redeemable rewards, trading or mobile apps are already live.

## Security rule

Never commit API keys, passwords, seed phrases, private keys, provider contracts containing confidential information, customer data or populated environment files. Use placeholders and secret-manager references only.
