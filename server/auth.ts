import { betterAuth } from 'better-auth';
import type { DatabaseSync } from 'node:sqlite';

export interface AuthOptions {
  secret: string;
  baseURL?: string;
}

export function createAuth(db: DatabaseSync, options: AuthOptions) {
  const trustedProxies = process.env.TRUSTED_PROXIES?.split(',')
    .map(value => value.trim())
    .filter(Boolean);

  return betterAuth({
    database: db,
    secret: options.secret,
    baseURL: options.baseURL,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: false,
    },
    user: {
      // No mailer: let signed-in users change their email immediately.
      changeEmail: {
        enabled: true,
        updateEmailWithoutVerification: true,
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      window: 60,
      max: 120,
      customRules: {
        '/sign-in/email': { window: 10, max: 10 },
        '/sign-up/email': { window: 600, max: 5 },
      },
    },
    advanced: {
      useSecureCookies: options.baseURL?.startsWith('https://') ?? false,
      ipAddress: {
        // Only trust forwarded client-IP headers when the deployment explicitly
        // lists its reverse proxies; otherwise the header could be spoofed.
        ipAddressHeaders: trustedProxies && trustedProxies.length > 0 ? ['x-forwarded-for', 'x-real-ip', 'cf-connecting-ip'] : [],
        ...(trustedProxies && trustedProxies.length > 0 ? { trustedProxies } : {}),
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
