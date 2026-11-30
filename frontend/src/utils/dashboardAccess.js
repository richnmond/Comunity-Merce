import { ROUTES } from '../constants/routes.js';

export function canAccessDashboard(user, { allowedRoles, allowedPermissions } = {}) {
  if (!user) return false;
  const roleAllowed = !allowedRoles?.length || allowedRoles.includes(user.role);
  const permissions = user.permissions || [];
  const permissionAllowed = !allowedPermissions?.length || permissions.includes('*') || allowedPermissions.some((permission) => permissions.includes(permission));
  return roleAllowed && permissionAllowed;
}

export function dashboardRouteForRole(role) {
  return ({
    super_admin: ROUTES.admin,
    community_admin: ROUTES.communityAdmin,
    business_owner: ROUTES.vendorDashboard,
    vendor_staff: ROUTES.customer,
    delivery_agent: ROUTES.delivery,
    customer: ROUTES.customer,
  })[role] || ROUTES.customer;
}
