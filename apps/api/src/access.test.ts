import { describe, expect, it } from 'vitest';
import { can, grantFor } from './access';

const team = { role: 'editor' as const, sections: ['bayans', 'schedule', 'nonsense'], canAdd: true, canEdit: false, canRemove: false };

describe('grantFor', () => {
  it('gives bootstrap admins everything, whatever the team list says', () => {
    expect(grantFor(true, team, 'user').role).toBe('admin');
    expect(can(grantFor(true, undefined, 'user'), 'books', 'remove')).toBe(true);
  });
  it('limits a manager to their sections and actions', () => {
    const g = grantFor(false, team, 'user');
    expect(g.sections).toEqual(['bayans', 'schedule']);
    expect(can(g, 'bayans', 'add')).toBe(true);
    expect(can(g, 'bayans', 'edit')).toBe(false);
    expect(can(g, 'books', 'view')).toBe(false);
  });
  it('gives an ordinary visitor nothing', () => {
    const g = grantFor(false, undefined, 'user');
    expect(g.role).toBe('user');
    expect(can(g, 'bayans', 'view')).toBe(false);
  });
});
