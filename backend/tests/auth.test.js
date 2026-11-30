import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';

describe('authentication foundation', () => {
  it('rejects registration with an invalid password through Zod validation', async () => {
    const response = await request(app).post('/api/v1/auth/register').send({
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.com',
      password: 'short',
    });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
    assert.equal(response.body.message, 'Request validation failed.');
  });

  it('rejects login with malformed input', async () => {
    const response = await request(app).post('/api/v1/auth/login').send({
      email: 'not-an-email',
      password: 'anything',
    });

    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  });

  it('requires a bearer token for the current-user endpoint', async () => {
    const response = await request(app).get('/api/v1/auth/me');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  it('requires a refresh cookie for token rotation', async () => {
    const response = await request(app).post('/api/v1/auth/refresh');

    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });

  it('requires authentication to revoke a refresh session', async () => {
    const response = await request(app).post('/api/v1/auth/logout');
    assert.equal(response.status, 401);
    assert.equal(response.body.success, false);
  });
});
