import { createMiddleware } from 'hono/factory';
import { createAuth, type Role } from './auth';
import { loadGrant, type Grant } from './access';

export type SessionUser = { id: string; email: string; name: string; image: string | null } & Grant;
export type AuthedEnv = { Bindings: Env; Variables: { user: SessionUser } };

const rank: Record<Role, number> = { user: 0, editor: 1, admin: 2 };

/** Loads the session (cookie on web, `Authorization`/cookie header from the Expo client) and enforces a minimum role. */
export const requireRole = (min: Role) => createMiddleware<AuthedEnv>(async (c, next) => {
  const session = await createAuth(c.env).api.getSession({ headers: c.req.raw.headers });
  if (!session) return c.json({ error: 'unauthenticated' }, 401);
  const u = session.user as typeof session.user & { role?: string };
  const grant = await loadGrant(c.env, u);
  if (rank[grant.role] < rank[min]) return c.json({ error: 'forbidden' }, 403);
  c.set('user', { id: u.id, email: u.email, name: u.name, image: u.image ?? null, ...grant });
  c.header('cache-control', 'private, no-store');
  await next();
});
