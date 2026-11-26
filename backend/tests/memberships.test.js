import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { decideMembershipSchema, requestMembershipSchema } from '../src/modules/memberships/validation.js';

describe('community memberships', () => {
  it('validates a request for a community', () => {
    assert.equal(
      requestMembershipSchema.safeParse({ communityId: '507f1f77bcf86cd799439011' }).success,
      true,
    );
    assert.equal(requestMembershipSchema.safeParse({ communityId: 'invalid' }).success, false);
  });

  it('allows approval with a community-scoped role', () => {
    assert.equal(decideMembershipSchema.safeParse({ status: 'active', role: 'vendor_staff' }).success, true);
  });

  it('requires a rejection reason and prevents assigning the global admin role', () => {
    assert.equal(decideMembershipSchema.safeParse({ status: 'rejected' }).success, false);
    assert.equal(decideMembershipSchema.safeParse({
      status: 'active',
      role: 'super_admin',
    }).success, false);
  });

  it('requires authentication for requests, personal memberships, and administration', async () => {
    const requestResponse = await request(app).post('/api/v1/memberships').send({
      communityId: '507f1f77bcf86cd799439011',
    });
    const ownMemberships = await request(app).get('/api/v1/memberships/mine');
    const adminMemberships = await request(app).get('/api/v1/memberships/community/507f1f77bcf86cd799439011');

    assert.equal(requestResponse.status, 401);
    assert.equal(ownMemberships.status, 401);
    assert.equal(adminMemberships.status, 401);
  });

});
