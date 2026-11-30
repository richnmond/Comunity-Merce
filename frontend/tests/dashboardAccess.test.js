import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { canAccessDashboard, dashboardRouteForRole } from '../src/utils/dashboardAccess.js';

describe('frontend dashboard access policy', () => {
  it('routes each supported role to its own dashboard', () => {
    assert.equal(dashboardRouteForRole('super_admin'), '/admin');
    assert.equal(dashboardRouteForRole('community_admin'), '/community-admin');
    assert.equal(dashboardRouteForRole('business_owner'), '/vendor/dashboard');
    assert.equal(dashboardRouteForRole('vendor_staff'), '/customer');
    assert.equal(dashboardRouteForRole('delivery_agent'), '/delivery');
    assert.equal(dashboardRouteForRole('customer'), '/customer');
  });

  it('denies anonymous users and users with the wrong role', () => {
    assert.equal(canAccessDashboard(null, { allowedRoles: ['super_admin'] }), false);
    assert.equal(canAccessDashboard({ role: 'customer' }, { allowedRoles: ['super_admin'] }), false);
  });

  it('requires both an allowed role and an allowed permission', () => {
    assert.equal(canAccessDashboard({ role: 'business_owner', permissions: ['business.manage'] }, { allowedRoles: ['business_owner'], allowedPermissions: ['business.manage'] }), true);
    assert.equal(canAccessDashboard({ role: 'business_owner', permissions: [] }, { allowedRoles: ['business_owner'], allowedPermissions: ['business.manage'] }), false);
    assert.equal(canAccessDashboard({ role: 'super_admin', permissions: ['*'] }, { allowedRoles: ['super_admin'], allowedPermissions: ['platform.dashboard'] }), true);
  });
});
