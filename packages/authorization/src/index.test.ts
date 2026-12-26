import { describe, expect, it } from 'vitest';
import { ROLES, can, canGrant, canManage, type Action } from './index.ts';

describe('permission matrix', () => {
  // The whole matrix, written out so a change to grants is a visible change to this test.
  const matrix: Record<Action, string> = {
    'org.read': 'owner admin organizer scorer',
    'org.update': 'owner admin',
    'member.list': 'owner admin organizer',
    'member.changeRole': 'owner admin',
    'member.remove': 'owner admin',
    'invite.create': 'owner admin',
    'tournament.read': 'owner admin organizer scorer',
    'tournament.create': 'owner admin organizer',
    'tournament.delete': 'owner admin',
    'result.report': 'owner admin organizer scorer',
  };
  for (const [action, allowed] of Object.entries(matrix)) {
    for (const role of ROLES) {
      it(`${role} ${allowed.split(' ').includes(role) ? 'may' : 'may not'} ${action}`, () => {
        expect(can(role, action as Action)).toBe(allowed.split(' ').includes(role));
      });
    }
  }

  it('default deny for missing or unknown roles', () => {
    expect(can(null, 'org.read')).toBe(false);
    expect(can('superuser' as never, 'org.read')).toBe(false);
  });
});

describe('granting roles (vertical escalation, threat model #6)', () => {
  it('only an owner can grant owner', () => {
    expect(canGrant('owner', 'owner')).toBe(true);
    expect(canGrant('admin', 'owner')).toBe(false);
  });
  it('nobody grants above their own rank, and scorers or organizers grant nothing', () => {
    expect(canGrant('admin', 'admin')).toBe(true);
    expect(canGrant('admin', 'scorer')).toBe(true);
    expect(canGrant('organizer', 'scorer')).toBe(false);
    expect(canGrant('scorer', 'scorer')).toBe(false);
  });
  it('admins cannot change or remove owners', () => {
    expect(canManage('admin', 'owner')).toBe(false);
    expect(canManage('owner', 'owner')).toBe(true);
    expect(canManage('admin', 'scorer')).toBe(true);
    expect(canManage('organizer', 'scorer')).toBe(false);
  });
});
