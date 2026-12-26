// Scoped RBAC (ADR-0005). Roles are held per organization; this module is the only place that
// decides what a role may do. The server calls it on every request; the UI may call it only to
// hide controls. Default deny: anything not listed is refused.

export const ROLES = ['owner', 'admin', 'organizer', 'scorer'] as const;
export type Role = (typeof ROLES)[number];

export type Action =
  | 'org.read'
  | 'org.update'
  | 'member.list'
  | 'member.changeRole'
  | 'member.remove'
  | 'invite.create'
  | 'tournament.read'
  | 'tournament.create'
  | 'tournament.delete'
  | 'result.report';

const grants: Record<Role, readonly Action[]> = {
  owner: ['org.read', 'org.update', 'member.list', 'member.changeRole', 'member.remove', 'invite.create',
    'tournament.read', 'tournament.create', 'tournament.delete', 'result.report'],
  admin: ['org.read', 'org.update', 'member.list', 'member.changeRole', 'member.remove', 'invite.create',
    'tournament.read', 'tournament.create', 'tournament.delete', 'result.report'],
  organizer: ['org.read', 'member.list', 'tournament.read', 'tournament.create', 'result.report'],
  scorer: ['org.read', 'tournament.read', 'result.report'],
};

const rank: Record<Role, number> = { owner: 4, admin: 3, organizer: 2, scorer: 1 };

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

/** May a member with this role perform this action? Unknown roles are denied. */
export function can(role: Role | null | undefined, action: Action): boolean {
  return !!role && isRole(role) && grants[role].includes(action);
}

/**
 * May `actor` grant `target` to someone (by invitation or role change)? Only owners grant owner;
 * nobody grants a role above their own; and you need the right to manage members at all.
 */
export function canGrant(actor: Role, target: Role): boolean {
  if (!can(actor, 'invite.create')) return false;
  if (target === 'owner') return actor === 'owner';
  return rank[actor] >= rank[target];
}

/** May `actor` change or remove a member who currently holds `current`? Admins cannot touch owners. */
export function canManage(actor: Role, current: Role): boolean {
  if (!can(actor, 'member.changeRole')) return false;
  return current !== 'owner' || actor === 'owner';
}
