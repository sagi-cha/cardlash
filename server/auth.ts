import { betterAuth } from 'better-auth';
import type { DatabaseSync } from 'node:sqlite';

import { sendVerificationEmail } from './mail';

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
      requireEmailVerification: true,
    },
    emailVerification: {
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail(user.email, url);
      },
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: true,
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
        ipAddressHeaders: ['x-forwarded-for', 'x-real-ip', 'cf-connecting-ip'],
        ...(trustedProxies && trustedProxies.length > 0 ? { trustedProxies } : {}),
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
