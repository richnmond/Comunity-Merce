import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import {
  createBusinessSchema,
  reviewBusinessSchema,
  updateBusinessSchema,
} from '../src/modules/businesses/validation.js';

const validApplication = {
  businessName: 'Green Valley Farms',
  communityId: '507f1f77bcf86cd799439011',
  businessType: 'farmer',
  description: 'Fresh seasonal produce.',
  email: 'contact@example.com',
  phone: '+234 800 123 4567',
  street: '12 Market Road',
  city: 'Ikeja',
  state: 'Lagos',
  country: 'Nigeria',
  productCategories: ['Vegetables', 'Fruit'],
};

describe('business registration', () => {
  it('accepts a complete farmer profile', () => {
    assert.equal(createBusinessSchema.safeParse(validApplication).success, true);
  });

  it('accepts all supported business types', () => {
    for (const businessType of ['farmer', 'retailer', 'wholesaler', 'local_business']) {
      assert.equal(createBusinessSchema.safeParse({ ...validApplication, businessType }).success, true);
    }
  });

  it('requires a valid business type, contact details, and at least one category', () => {
    assert.equal(createBusinessSchema.safeParse({ ...validApplication, businessType: 'broker' }).success, false);
    assert.equal(createBusinessSchema.safeParse({ ...validApplication, email: 'invalid' }).success, false);
    assert.equal(createBusinessSchema.safeParse({ ...validApplication, productCategories: [] }).success, false);
  });

  it('requires at least one field when updating a profile', () => {
    assert.equal(updateBusinessSchema.safeParse({}).success, false);
    assert.equal(updateBusinessSchema.safeParse({ description: 'Updated profile.' }).success, true);
  });

  it('requires a rejection reason and accepts approval decisions', () => {
    assert.equal(reviewBusinessSchema.safeParse({ status: 'rejected' }).success, false);
    assert.equal(reviewBusinessSchema.safeParse({
      status: 'rejected',
      rejectionReason: 'Please provide a valid business registration number.',
    }).success, true);
    assert.equal(reviewBusinessSchema.safeParse({ status: 'approved' }).success, true);
  });

  it('requires authentication to create or read business applications', async () => {
    const creation = await request(app).post('/api/v1/businesses').send(validApplication);
    const listing = await request(app).get('/api/v1/businesses/mine');
    const reviewQueue = await request(app).get('/api/v1/businesses/review');

    assert.equal(creation.status, 401);
    assert.equal(listing.status, 401);
    assert.equal(reviewQueue.status, 401);
  });
});
