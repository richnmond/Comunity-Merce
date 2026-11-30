import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { createStoreSchema, imageSchema, statusSchema, updateStoreSchema } from '../src/modules/stores/validation.js';

const allHours = Object.fromEntries(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => [day, { closed: false, open: '09:00', close: '17:00' }]));
const payload = { name: 'Lekki Market', slug: 'lekki-market', businessId: '507f1f77bcf86cd799439011', email: 'shop@example.com', phone: '+2348012345678', street: '12 Market Road', state: 'Lagos', city: 'Lekki', area: 'Phase 1', hours: allHours };

describe('store management', () => {
  it('accepts a complete store and weekly schedule', () => assert.equal(createStoreSchema.safeParse(payload).success, true));
  it('rejects invalid time ranges and malformed slug values', () => {
    assert.equal(createStoreSchema.safeParse({ ...payload, hours: { ...allHours, monday: { closed: false, open: '18:00', close: '09:00' } } }).success, false);
    assert.equal(createStoreSchema.safeParse({ ...payload, slug: 'has spaces' }).success, false);
  });
  it('allows partial updates but rejects empty updates', () => {
    assert.equal(updateStoreSchema.safeParse({ description: 'Updated details' }).success, true);
    assert.equal(updateStoreSchema.safeParse({}).success, false);
  });
  it('validates image media type and activation states', () => {
    assert.equal(imageSchema.safeParse({ image: 'data', contentType: 'image/svg+xml', kind: 'logo' }).success, false);
    assert.equal(statusSchema.safeParse({ status: 'active' }).success, true);
    assert.equal(statusSchema.safeParse({ status: 'suspended' }).success, false);
  });
  it('requires authentication for store creation and private store access', async () => {
    assert.equal((await request(app).post('/api/v1/stores').send(payload)).status, 401);
    assert.equal((await request(app).get('/api/v1/stores/mine')).status, 401);
  });
  it('keeps public active listings database backed', async () => {
    const response = await request(app).get('/api/v1/stores/public');
    assert.equal(response.status, 503);
    assert.equal(response.body.success, false);
  });
});
