import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { publicCommunity } from '../src/modules/communities/service.js';
import {
  assignAdministratorSchema,
  createCommunitySchema,
  statusCommunitySchema,
  updateCommunitySchema,
} from '../src/modules/communities/validation.js';

describe('community management foundation', () => {
  it('accepts a valid community creation payload', () => {
    const result = createCommunitySchema.safeParse({
      name: 'Lekki Community',
      slug: 'lekki-community',
      description: 'A local community.',
      city: 'Lekki',
      state: 'Lagos',
    });
    assert.equal(result.success, true);
  });

  it('normalizes a user-entered slug to lowercase hyphen format', () => {
    const result = createCommunitySchema.safeParse({
      name: 'Lekki Community',
      slug: 'Lekki Community',
    });
    assert.equal(result.success, true);
    assert.equal(result.data.slug, 'lekki-community');
  });

  it('rejects a name that is too short after trimming whitespace', () => {
    const result = createCommunitySchema.safeParse({
      name: '  ',
    });
    assert.equal(result.success, false);
  });

  it('requires at least one community update field', () => {
    assert.equal(updateCommunitySchema.safeParse({}).success, false);
  });

  it('does not expose administrator contact details in public community profiles', () => {
    const community = {
      _id: '507f1f77bcf86cd799439011', name: 'Lekki Community', slug: 'lekki',
      administrators: [{ _id: '507f1f77bcf86cd799439012', firstName: 'Ada', lastName: 'Admin', email: 'private@example.com' }],
    };
    assert.deepEqual(publicCommunity(community).administrators, []);
    assert.equal(publicCommunity(community, true).administrators[0].email, 'private@example.com');
  });

  it('validates community status and administrator assignment', () => {
    assert.equal(statusCommunitySchema.safeParse({ isActive: false }).success, true);
    assert.equal(assignAdministratorSchema.safeParse({ userId: '507f1f77bcf86cd799439011' }).success, true);
  });

  it('requires authentication to create a community', async () => {
    const response = await request(app).post('/api/v1/communities').send({
      name: 'Lekki Community',
    });
    assert.equal(response.status, 401);
  });

  it('returns service unavailable for public listing while MongoDB is disconnected', async () => {
    const response = await request(app).get('/api/v1/communities');
    assert.equal(response.status, 503);
    assert.equal(response.body.success, false);
  });
});
