import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { disconnectDatabase } from '../src/config/database.js';

after(async () => {
  await disconnectDatabase();
});

describe('GET /api/v1/health', () => {
  it('reports server health and the actual disconnected database status', async () => {
    const response = await request(app).get('/api/v1/health');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.server, 'up');
    assert.equal(response.body.database, 'disconnected');
    assert.equal(Number.isNaN(Date.parse(response.body.timestamp)), false);
    assert.equal(typeof response.body.message, 'string');
  });

  it('provides a liveness endpoint that does not require MongoDB', async () => {
    const response = await request(app).get('/api/v1/health/live');

    assert.equal(response.status, 200);
    assert.equal(response.body.success, true);
    assert.equal(response.body.server, 'up');
  });

  it('reports readiness unavailable while MongoDB is disconnected', async () => {
    const response = await request(app).get('/api/v1/health/ready');

    assert.equal(response.status, 503);
    assert.equal(response.body.success, false);
    assert.equal(response.body.database, 'disconnected');
  });
});
