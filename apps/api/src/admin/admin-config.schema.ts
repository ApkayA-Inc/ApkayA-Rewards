import { z } from 'zod';

const code = z.string().trim().min(2).max(24).regex(/^[A-Z0-9][A-Z0-9_-]*$/, 'Use uppercase letters, numbers, hyphens or underscores.');
const countryCode = z.string().trim().length(2).regex(/^[A-Z]{2}$/, 'Use an ISO 3166-1 alpha-2 country code.');
const currencyCode = z.string().trim().length(3).regex(/^[A-Z]{3}$/, 'Use an ISO 4217-style three-letter code.');
const secretManagerReference = z.string().trim().min(8).max(200).regex(/^(vault|aws-secrets-manager|gcp-secret-manager):\\/\\//, 'Use a secret-manager reference URI; raw credential values are not accepted.');

const uniqueBy = <T>(items: T[], key: (item: T) => string) => new Set(items.map(key)).size === items.length;

export const platformConfigSchema = z.object({
  schemaVersion: z.literal(1),
  countries: z.array(z.object({
    code: countryCode,
    name: z.string().trim().min(2).max(100),
    enabled: z.boolean(),
    complianceApproved: z.boolean(),
    complianceEvidenceReference: z.string().trim().min(8).max(250).nullable(),
    defaultCurrencyCode: currencyCode.nullable(),
    supportedLocales: z.array(z.string().trim().min(2).max(20)).max(20),
  }).strict()).max(250),
  currencies: z.array(z.object({
    code: currencyCode,
    name: z.string().trim().min(2).max(80),
    symbol: z.string().trim().min(1).max(8),
    decimals: z.number().int().min(0).max(18),
    kind: z.enum(['FIAT', 'CRYPTO', 'POINTS']),
    enabled: z.boolean(),
  }).strict()).max(150),
  networks: z.array(z.object({
    code,
    name: z.string().trim().min(2).max(100),
    family: z.enum(['EVM', 'SOLANA', 'TON', 'BITCOIN', 'OTHER']),
    chainId: z.string().trim().max(80).nullable(),
    nativeCurrencyCode: currencyCode.nullable(),
    explorerUrl: z.string().url().max(500).nullable(),
    confirmationsRequired: z.number().int().min(1).max(10000),
    enabled: z.boolean(),
  }).strict()).max(100),
  paymentProviders: z.array(z.object({
    code,
    displayName: z.string().trim().min(2).max(100),
    mode: z.enum(['DISABLED', 'SANDBOX']),
    countries: z.array(countryCode).max(250),
    currencies: z.array(currencyCode).max(150),
    methods: z.array(z.string().trim().min(2).max(50)).max(30),
    credentialReference: secretManagerReference.nullable(),
    webhookSecretReference: secretManagerReference.nullable(),
  }).strict()).max(50),
  adProviders: z.array(z.object({
    code,
    displayName: z.string().trim().min(2).max(100),
    mode: z.enum(['DISABLED', 'SANDBOX']),
    placements: z.array(z.string().trim().min(2).max(60)).max(30),
    countries: z.array(countryCode).max(250),
    rewarded: z.boolean(),
  }).strict()).max(50),
  featureFlags: z.object({
    rewards: z.boolean(),
    paperTrading: z.boolean(),
    virtualMiningSimulation: z.boolean(),
    gameHub: z.boolean(),
    marketplace: z.boolean(),
    walletPreview: z.boolean(),
    payments: z.boolean(),
    deposits: z.boolean(),
    withdrawals: z.boolean(),
    realMining: z.boolean(),
    tokenTransfers: z.boolean(),
    liveTrading: z.boolean(),
    rewardedAds: z.boolean(),
  }).strict(),
}).strict().superRefine((config, context) => {
  const collections: Array<[string, boolean]> = [
    ['countries', uniqueBy(config.countries, (item) => item.code)],
    ['currencies', uniqueBy(config.currencies, (item) => item.code)],
    ['networks', uniqueBy(config.networks, (item) => item.code)],
    ['paymentProviders', uniqueBy(config.paymentProviders, (item) => item.code)],
    ['adProviders', uniqueBy(config.adProviders, (item) => item.code)],
  ];
  for (const [path, unique] of collections) {
    if (!unique) context.addIssue({ code: 'custom', path: [path], message: 'Codes must be unique within this list.' });
  }

  const currencyCodes = new Set(config.currencies.map((item) => item.code));
  const countryCodes = new Set(config.countries.map((item) => item.code));
  for (const [index, country] of config.countries.entries()) {
    if (country.enabled && !country.complianceApproved) {
      context.addIssue({ code: 'custom', path: ['countries', index, 'enabled'], message: 'A country cannot be enabled until compliance approval is recorded.' });
    }
    if (country.enabled && !country.complianceEvidenceReference?.trim()) {
      context.addIssue({ code: 'custom', path: ['countries', index, 'complianceEvidenceReference'], message: 'An evidence reference is required before enabling a country.' });
    }
    if (country.defaultCurrencyCode && !currencyCodes.has(country.defaultCurrencyCode)) {
      context.addIssue({ code: 'custom', path: ['countries', index, 'defaultCurrencyCode'], message: 'The default currency must exist in the currency registry.' });
    }
  }
  for (const [index, network] of config.networks.entries()) {
    if (network.nativeCurrencyCode && !currencyCodes.has(network.nativeCurrencyCode)) {
      context.addIssue({ code: 'custom', path: ['networks', index, 'nativeCurrencyCode'], message: 'The native currency must exist in the currency registry.' });
    }
  }
  for (const [index, provider] of config.paymentProviders.entries()) {
    if (provider.countries.some((item) => !countryCodes.has(item))) {
      context.addIssue({ code: 'custom', path: ['paymentProviders', index, 'countries'], message: 'Every provider country must exist in the country registry.' });
    }
    if (provider.currencies.some((item) => !currencyCodes.has(item))) {
      context.addIssue({ code: 'custom', path: ['paymentProviders', index, 'currencies'], message: 'Every provider currency must exist in the currency registry.' });
    }
  }
  for (const [index, provider] of config.adProviders.entries()) {
    if (provider.countries.some((item) => !countryCodes.has(item))) {
      context.addIssue({ code: 'custom', path: ['adProviders', index, 'countries'], message: 'Every ad-provider country must exist in the country registry.' });
    }
  }

  const blockedUntilSeparateRelease = ['payments', 'deposits', 'withdrawals', 'realMining', 'tokenTransfers', 'liveTrading', 'rewardedAds'] as const;
  for (const flag of blockedUntilSeparateRelease) {
    if (config.featureFlags[flag]) {
      context.addIssue({
        code: 'custom',
        path: ['featureFlags', flag],
        message: 'This capability is not enabled in the current release. It requires a separate integration, security and launch approval.',
      });
    }
  }
});

export type PlatformConfig = z.infer<typeof platformConfigSchema>;

export const DEFAULT_PLATFORM_CONFIG: PlatformConfig = {
  schemaVersion: 1,
  countries: [],
  currencies: [
    { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, kind: 'FIAT', enabled: true },
    { code: 'PHP', name: 'Philippine Peso', symbol: '₱', decimals: 2, kind: 'FIAT', enabled: true },
  ],
  networks: [],
  paymentProviders: [],
  adProviders: [],
  featureFlags: {
    rewards: true,
    paperTrading: true,
    virtualMiningSimulation: true,
    gameHub: false,
    marketplace: false,
    walletPreview: true,
    payments: false,
    deposits: false,
    withdrawals: false,
    realMining: false,
    tokenTransfers: false,
    liveTrading: false,
    rewardedAds: false,
  },
};

export function toPublicPlatformConfig(config: PlatformConfig) {
  return {
    schemaVersion: config.schemaVersion,
    countries: config.countries.filter((item) => item.enabled).map(({ code, name, defaultCurrencyCode, supportedLocales }) => ({
      code, name, defaultCurrencyCode, supportedLocales,
    })),
    currencies: config.currencies.filter((item) => item.enabled),
    networks: config.networks.filter((item) => item.enabled),
    paymentProviders: config.featureFlags.payments ? config.paymentProviders.filter((item) => item.mode !== 'DISABLED').map(({ code, displayName, mode, countries, currencies, methods }) => ({
      code, displayName, mode, countries, currencies, methods,
    })) : [],
    adProviders: config.featureFlags.rewardedAds ? config.adProviders.filter((item) => item.mode !== 'DISABLED').map(({ code, displayName, mode, placements, countries, rewarded }) => ({
      code, displayName, mode, placements, countries, rewarded,
    })) : [],
    featureFlags: config.featureFlags,
  };
}
