import type { Role } from './auth';
import type { Session } from './session';

/**
 * Role-based access control utilities
 */

export const ROLE_PERMISSIONS: Record<Role, string[]> = {
  Admin: ['*'], // Full access
  Approver: ['por:read', 'por:approve', 'por:reject', 'por:comment'],
  Employee: ['por:read', 'por:create', 'por:submit', 'por:comment'],
  Viewer: ['por:read'],
};

/**
 * Check if user has required role
 */
export function hasRole(session: Session | null, allowedRoles: Role[]): boolean {
  if (!session) return false;
  return allowedRoles.includes(session.role);
}

/**
 * Check if user can perform action
 */
export function canPerformAction(session: Session | null, action: string): boolean {
  if (!session) return false;

  const permissions = ROLE_PERMISSIONS[session.role] || [];

  // Admin has wildcard access
  if (permissions.includes('*')) return true;

  return permissions.includes(action);
}

/**
 * Require specific role or throw error
 */
export function requireRole(session: Session | null, allowedRoles: Role[]): void {
  if (!session) {
    throw new Error('Unauthorized: No session');
  }

  if (!hasRole(session, allowedRoles)) {
    throw new Error(`Forbidden: Requires one of roles: ${allowedRoles.join(', ')}`);
  }
}

/**
 * Check if user can approve/reject PORs
 */
export function canApprove(session: Session | null): boolean {
  return hasRole(session, ['Admin', 'Approver']);
}

/**
 * Check if user can fulfill PORs
 */
export function canFulfill(session: Session | null): boolean {
  return hasRole(session, ['Admin']);
}

/**
 * Check if user can access admin features
 */
export function isAdmin(session: Session | null): boolean {
  return hasRole(session, ['Admin']);
}

/**
 * Check if user can create PORs
 */
export function canCreatePOR(session: Session | null): boolean {
  return hasRole(session, ['Admin', 'Employee', 'Approver']);
}

/**
 * Check if user owns a resource
 */
export function isOwner(session: Session | null, resourceCreatorId: string): boolean {
  if (!session) return false;
  return session.userId === resourceCreatorId;
}

/**
 * Check if user can edit/delete a POR
 * Only owner can edit draft PORs, admins can always edit
 */
export function canEditPOR(
  session: Session | null,
  porStatus: string,
  porCreatorId: string
): boolean {
  if (!session) return false;

  // Admin can always edit
  if (isAdmin(session)) return true;

  // Owner can edit only if it's a draft
  if (porStatus === 'Draft' && isOwner(session, porCreatorId)) return true;

  return false;
}
