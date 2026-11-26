import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getPermissions, hasPermission, ROLES } from '../src/config/permissions.js';
import { authorize } from '../src/middleware/authorize.js';

describe('role permissions', () => {
  it('gives super administrators wildcard permissions', () => {
    assert.equal(hasPermission(ROLES.super_admin, 'communities.manage'), true);
    assert.deepEqual(getPermissions(ROLES.super_admin), ['*']);
  });

  it('does not grant community administration to customers', () => {
    assert.equal(hasPermission(ROLES.customer, 'communities.manage'), false);
    assert.equal(hasPermission(ROLES.customer, 'cart.manage'), true);
    assert.equal(hasPermission(ROLES.customer, 'business.apply'), true);
    assert.equal(hasPermission(ROLES.customer, 'business.manage'), false);
    assert.equal(hasPermission(ROLES.customer, 'memberships.manage'), false);
    assert.equal(hasPermission(ROLES.community_admin, 'memberships.manage'), true);
  });

  it('allows delivery agents to manage deliveries only', () => {
    assert.equal(hasPermission(ROLES.delivery_agent, 'deliveries.manage'), true);
    assert.equal(hasPermission(ROLES.delivery_agent, 'business.manage'), false);
  });

  it('authorize middleware returns 403 for a missing permission', () => {
    const middleware = authorize('communities.manage');
    const next = (error) => error;
    const error = middleware({ user: { role: ROLES.customer } }, {}, next);

    assert.equal(error.statusCode, 403);
  });

  it('authorize middleware allows a permitted role', () => {
    const middleware = authorize('deliveries.manage');
    let allowed = false;
    middleware(
      { user: { role: ROLES.delivery_agent } },
      {},
      (error) => { allowed = error === undefined; },
    );
    assert.equal(allowed, true);
  });
});
