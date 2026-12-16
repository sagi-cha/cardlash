import { betterAuth } from 'better-auth';
import type { DatabaseSync } from 'node:sqlite';

export interface AuthOptions {
  secret: string;
  baseURL?: string;
}

export function createAuth(db: DatabaseSync, options: AuthOptions) {
  return betterAuth({
    database: db,
    secret: options.secret,
    baseURL: options.baseURL,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 120,
      customRules: {
        '/sign-in/email': { window: 10, max: 10 },
        '/sign-up/email': { window: 60, max: 20 },
      },
    },
    advanced: {
      useSecureCookies: options.baseURL?.startsWith('https://') ?? false,
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
