import { drizzle } from 'drizzle-orm/d1';
import { eq } from 'drizzle-orm';
import { ADMIN_ENTITIES, type Access, type AdminEntity } from '@drmushtaque/shared';
import * as s from './db/schema';
import { adminEmails, type Role } from './auth';

export type Grant = Access & { role: Role };

const full = (role: Role): Grant => ({ role, sections: ADMIN_ENTITIES, add: true, edit: true, remove: true });
const none: Grant = { role: 'user', sections: [], add: false, edit: false, remove: false };

type TeamRow = { role: 'editor' | 'admin'; sections: string[]; canAdd: boolean; canEdit: boolean; canRemove: boolean };

/**
 * Order: ADMIN_EMAILS secret (always full admin) → the team list → the role column on the user
 * (rows from before the team list existed). Removing someone from the team also resets that column.
 */
export function grantFor(isBootstrapAdmin: boolean, team: TeamRow | undefined, userRole: string | null | undefined): Grant {
  if (isBootstrapAdmin) return full('admin');
  if (team) {
    if (team.role === 'admin') return full('admin');
    return { role: 'editor', sections: ADMIN_ENTITIES.filter(e => team.sections.includes(e)), add: team.canAdd, edit: team.canEdit, remove: team.canRemove };
  }
  if (userRole === 'admin' || userRole === 'editor') return full(userRole);
  return none;
}

export async function loadGrant(env: Env, user: { email: string; role?: string | null }): Promise<Grant> {
  const email = user.email.toLowerCase();
  const bootstrap = adminEmails(env).has(email);
  const team = bootstrap ? undefined : await drizzle(env.DB).select().from(s.teamMembers).where(eq(s.teamMembers.email, email)).get();
  return grantFor(bootstrap, team, user.role);
}

export const can = (g: Grant, section: AdminEntity, action: 'view' | 'add' | 'edit' | 'remove') =>
  g.sections.includes(section) && (action === 'view' || g[action]);
