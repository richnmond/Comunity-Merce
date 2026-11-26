export const ROLES = Object.freeze({
  super_admin: 'super_admin',
  community_admin: 'community_admin',
  business_owner: 'business_owner',
  vendor_staff: 'vendor_staff',
  customer: 'customer',
  delivery_agent: 'delivery_agent',
});

export const ROLE_PERMISSIONS = Object.freeze({
  super_admin: ['*'],
  community_admin: [
    'communities.manage',
    'memberships.manage',
    'businesses.review',
    'users.view',
  ],
  business_owner: [
    'business.manage',
    'stores.manage',
    'products.manage',
    'inventory.manage',
    'orders.manage',
  ],
  vendor_staff: [
    'products.manage',
    'inventory.manage',
    'orders.view',
  ],
  customer: [
    'catalog.view',
    'cart.manage',
    'orders.manage',
    'profile.manage',
    'business.apply',
  ],
  delivery_agent: [
    'deliveries.manage',
    'orders.view',
  ],
});

export function getPermissions(role) {
  return ROLE_PERMISSIONS[role] || [];
}

export function hasPermission(role, permission) {
  const permissions = getPermissions(role);
  return permissions.includes('*') || permissions.includes(permission);
}
