import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { z } from 'zod';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { RewardsModule } from './rewards/rewards.module';
import { AdminModule } from './admin/admin.module';
import { PaperTradingModule } from './paper-trading/paper-trading.module';
import { UsersModule } from './users/users.module';
import { VirtualMiningModule } from './virtual-mining/virtual-mining.module';
import { PromotionsModule } from './promotions/promotions.module';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default('api/v1'),
  WEB_ORIGIN: z.string().url().optional(),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default('15m'),
  MFA_ENCRYPTION_KEY: z.string().optional().transform((value) => value?.trim() || undefined).refine((value) => value === undefined || (Buffer.from(value, 'base64').length === 32 && Buffer.from(value, 'base64').toString('base64') === value), 'MFA_ENCRYPTION_KEY must be a canonical base64-encoded 32-byte key.'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: z.enum(['true', 'false']).default('false'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().min(3).optional(),
}).superRefine((env, context) => {
  if (env.NODE_ENV === 'production') {
    if (!env.WEB_ORIGIN?.trim()) context.addIssue({ code: 'custom', path: ['WEB_ORIGIN'], message: 'WEB_ORIGIN must be set to the production web app origin.' });
    if (!env.SMTP_HOST?.trim()) context.addIssue({ code: 'custom', path: ['SMTP_HOST'], message: 'SMTP_HOST is required in production.' });
    if (!env.SMTP_USER?.trim()) context.addIssue({ code: 'custom', path: ['SMTP_USER'], message: 'SMTP_USER is required in production.' });
    if (!env.SMTP_PASS?.trim()) context.addIssue({ code: 'custom', path: ['SMTP_PASS'], message: 'SMTP_PASS is required in production.' });
    if (!env.EMAIL_FROM?.trim()) context.addIssue({ code: 'custom', path: ['EMAIL_FROM'], message: 'EMAIL_FROM is required in production.' });
  }
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: (env) => envSchema.parse(env),
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }]),
    PrismaModule,
    HealthModule,
    AuthModule,
    RewardsModule,
    AdminModule,
    PaperTradingModule,
    UsersModule,
    VirtualMiningModule,
    PromotionsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
