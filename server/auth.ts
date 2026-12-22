import { betterAuth } from 'better-auth';
import { APIError } from 'better-auth/api';
import type { DatabaseSync } from 'node:sqlite';

export interface AuthOptions {
  secret: string;
  baseURL?: string;
}

export const USERNAME_TAKEN_MESSAGE = 'That username is already taken.';

/**
 * Case-insensitive display-name collision check shared by the signup hook and
 * the update-user route. `exceptUserId` lets an account keep its own name.
 */
export function isUsernameTaken(db: DatabaseSync, name: string, exceptUserId?: string): boolean {
  const row = db
    .prepare('SELECT 1 AS ok FROM user WHERE name IS NOT NULL AND lower(name) = lower(?) AND (? IS NULL OR id != ?) LIMIT 1')
    .get(name, exceptUserId ?? null, exceptUserId ?? null);
  return row !== undefined;
}

function usernameTakenError(): APIError {
  return new APIError('CONFLICT', { message: USERNAME_TAKEN_MESSAGE });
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
    databaseHooks: {
      user: {
        create: {
          // Names identify players across profiles, ratings and match history,
          // so a second account may not take one (case-insensitively).
          before: async user => {
            const name = typeof user.name === 'string' ? user.name : '';
            if (name !== '' && isUsernameTaken(db, name)) throw usernameTakenError();
          },
        },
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
