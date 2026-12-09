import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { expo } from '@better-auth/expo';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './db/schema';

export type Role = 'user' | 'editor' | 'admin';

/** Better Auth needs the request's bindings, so the instance is built per request (cheap: no I/O). */
export function createAuth(env: Env) {
  const admins = adminEmails(env);
  return betterAuth({
    appName: 'ড. মুশতাক আহমদ',
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(drizzle(env.DB, { schema }), {
      provider: 'sqlite',
      schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification },
    }),
    // Google is enabled once its OAuth client is configured (wrangler secret put GOOGLE_CLIENT_ID / _SECRET).
    socialProviders: env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET, prompt: 'select_account' } }
      : {},
    user: {
      additionalFields: {
        // Never settable by the client; changed only by admins through /api/admin/users.
        role: { type: 'string', required: false, defaultValue: 'user', input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async u => ({ data: { ...u, role: admins.has(u.email.toLowerCase()) ? 'admin' : 'user' } }),
        },
      },
    },
    session: { expiresIn: 60 * 60 * 24 * 60, updateAge: 60 * 60 * 24 }, // 60 days, refreshed daily
    trustedOrigins: [env.BETTER_AUTH_URL, 'drmushtaque://', ...(isDevOrigin(env, 'http://localhost:8081') ? ['http://localhost:8081'] : [])],
    plugins: [expo()],
  });
}

/** localhost origins are trusted only while the Worker itself runs locally, never in production. */
export function isDevOrigin(env: { BETTER_AUTH_URL: string }, origin: string) {
  return /^http:\/\/localhost:\d+$/.test(origin) && new URL(env.BETTER_AUTH_URL).hostname === 'localhost';
}

export function adminEmails(env: Env) {
  return new Set((env.ADMIN_EMAILS ?? '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean));
}

/** Bootstrap admins (ADMIN_EMAILS) are admins even if their row says otherwise. */
export function effectiveRole(env: Env, u: { email: string; role?: string | null }): Role {
  if (adminEmails(env).has(u.email.toLowerCase())) return 'admin';
  return u.role === 'admin' || u.role === 'editor' ? u.role : 'user';
}
