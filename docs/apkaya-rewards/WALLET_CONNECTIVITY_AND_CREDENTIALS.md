# Wallet Connectivity and Credential Plan

**Status:** Architecture research only. No crypto custody, e-money issuance, remittance or live transfers are approved for launch.

## Distinguish the wallet types

1. **App points wallet:** internal, non-transferable, non-redeemable promotional points. It is a reward ledger, not money.
2. **Sandbox fiat wallet:** simulated balance for demo deposits/withdrawals. Clearly marked test-only.
3. **Internal user transfer wallet:** a transfer feature can create money movement and legal obligations; do not enable until legal classification and provider model are approved.
4. **Non-custodial crypto wallet connection:** user connects a wallet and signs from their own wallet. ApkayA must not receive seed phrases or private keys.
5. **Custodial wallet:** platform or provider controls keys/assets. This is not an MVP feature and requires a specialist regulatory, custody and security review.

## Recommended demo

- Implement the internal double-entry ledger and a sandbox balance.
- Use mock deposits, mock withdrawals and simulated peer-to-peer transfers with conspicuous DEMO labels.
- Do not represent the demo ledger as a bank account, e-money account, deposit, crypto balance or redeemable claim.
- Do not connect real funds or use production provider keys.
- Keep the wallet ledger independent of the UI and external payment provider adapters.

## Wallet connectivity candidates

### WalletConnect

Purpose: connect an existing user-controlled wallet to a web/mobile dapp; it is not itself a custodian, exchange or fiat payment gateway.

Credential:
- Create a project in WalletConnect Cloud and obtain a Project ID.
- Treat the Project ID as an application identifier, not a private wallet key. Restrict allowed origins/domains and rotate if abused.
- Keep any server-side secrets separate; do not embed private credentials in browser/mobile builds.
- Use chain allowlists, verify requested methods, show transaction details and require the user's wallet to sign.

Provider pricing/free allowance was not conclusively established in this research; do not mark as free until checked in the current dashboard and terms.

Official developer portal: https://cloud.walletconnect.com/

### Coinbase Developer Platform (CDP)

Purpose: developer APIs for wallet infrastructure, including non-custodial user wallets and server wallets.

- CDP non-custodial wallets can be user-controlled; private key security is handled by the provider's architecture and users can export keys.
- Server wallets are developer-controlled and can perform transactions under policy controls; this is a materially different custody/control model.
- CDP API keys and secrets must remain server-side. Use scoped credentials, key rotation and origin restrictions where available.
- Review product availability, fees, geographic eligibility, terms and legal requirements before selection. No assumption is made that every CDP product is free or available in the Philippines.

References:
- https://docs.cdp.coinbase.com/get-started/overview
- https://docs.cdp.coinbase.com/wallets/non-custodial-wallets/overview
- https://www.coinbase.com/developer-platform/products/wallets

## Credential handling

| Credential | Exposure | Rule |
|---|---|---|
| WalletConnect Project ID | Public app configuration | Restrict origins; usage-monitor; never confuse with signing secret |
| CDP API key ID / secret | Backend only | Secret manager; scoped permissions; never frontend |
| RPC endpoint URL with token | Backend only | Per-chain and per-environment credentials; rate-limit |
| User wallet private key / seed phrase | Never collected by ApkayA | User retains control; never request or store phrase |
| Testnet deployer key | Local secure test environment only | Never commit; no mainnet funds |
| Production signer / custody key | Not provisioned | Requires approved custody architecture, multisig/KMS/HSM, independent review and formal release approval |

## Smart-contract / chain integration

- Start with public read-only RPC and testnet contracts.
- Use a separate project and endpoint per chain/environment.
- Apply origin/IP restrictions and rate limits.
- Never sign transactions in the browser with platform master keys.
- Production contract deployment requires independent audit, multisig governance, key recovery and emergency pause procedures.
- A token deployment does not create legal approval to sell, distribute, custody, exchange or promise redemption of the token.

## Philippines legal and provider gate

A wallet UI does not itself determine the legal category. Actual functions matter: who controls keys/funds, whether value is accepted by third parties, whether users can transfer or redeem, and whether ApkayA arranges exchange or remittance.

The BSP's electronic-money rules describe e-money and distinguish closed-loop merchant arrangements from open-loop arrangements; applicable authority/licensing and safeguards depend on the actual activity. BSP also published a continued moratorium on new VASP licenses beginning 1 September 2025, subject to reassessment. Obtain current Philippine counsel and provider/regulator confirmation before enabling any live-money or crypto service.

References:
- https://www.bsp.gov.ph/Regulations/MORB/202606_MORB/Part%2007/Part%20VII_01%20Electronic%20Payment%20and%20Financial%20Services.pdf
- https://www.bsp.gov.ph/Regulations/Issuances/2025/M-2025-031.pdf

## Release gates

- Demo: sandbox ledger only.
- Wallet connect demo: user-controlled wallet and testnet only; no seed phrase collection.
- Private pilot: legal review, provider approval, threat model, penetration testing and clear user disclosures.
- Production: appropriate licensing/partner model, audited controls, incident response, reconciliations, support and recovery procedures.
