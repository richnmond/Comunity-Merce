import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import request from 'supertest';
import app from '../src/app.js';
import { cookieOptions } from '../src/modules/auth/controller.js';
import { getAuthConfiguration, hashRefreshToken, signRefreshToken, verifyRefreshToken } from '../src/utils/tokens.js';
import { validateEnvironment } from '../src/config/environment.js';
import { auditQuerySchema } from '../src/modules/admin/validation.js';
import { validate } from '../src/middleware/validate.js';

const claims = { sub: '507f1f77bcf86cd799439011' };
const jwtOptions = { algorithm: 'HS256', issuer: 'comunity-merce', audience: 'comunity-merce-api' };

describe('security regression checks', () => {
  it('rejects missing, malformed, expired, and incorrectly signed access tokens', async () => {
    const oldAccess = process.env.JWT_ACCESS_SECRET; const oldRefresh = process.env.JWT_REFRESH_SECRET;
    process.env.JWT_ACCESS_SECRET = 'z'.repeat(32); process.env.JWT_REFRESH_SECRET = 'w'.repeat(32);
    try {
      const missing = await request(app).get('/api/v1/auth/me');
      const malformed = await request(app).get('/api/v1/auth/me').set('Authorization', 'Bearer not-a-jwt');
      const oldToken = jwt.sign(claims, process.env.JWT_ACCESS_SECRET, { ...jwtOptions, expiresIn: -1 });
      const expired = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${oldToken}`);
      const wrongSignature = jwt.sign(claims, 'y'.repeat(32), { ...jwtOptions, expiresIn: '2m' });
      const invalid = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${wrongSignature}`);
      for (const response of [missing, malformed, expired, invalid]) assert.equal(response.status, 401);
    } finally {
      if (oldAccess === undefined) delete process.env.JWT_ACCESS_SECRET; else process.env.JWT_ACCESS_SECRET = oldAccess;
      if (oldRefresh === undefined) delete process.env.JWT_REFRESH_SECRET; else process.env.JWT_REFRESH_SECRET = oldRefresh;
    }
  });

  it('rejects missing authentication for each dashboard reporting scope', async () => {
    const responses = await Promise.all([
      request(app).get('/api/v1/admin/overview'),
      request(app).get('/api/v1/admin/community/507f1f77bcf86cd799439011/overview'),
      request(app).get('/api/v1/admin/business/overview'),
      request(app).get('/api/v1/admin/audit-logs'),
      request(app).get('/api/v1/admin/stores'),
    ]);
    assert.deepEqual(responses.map((response) => response.status), [401, 401, 401, 401, 401]);
  });

  it('requires distinct access and refresh secrets', () => {
    const oldAccess = process.env.JWT_ACCESS_SECRET; const oldRefresh = process.env.JWT_REFRESH_SECRET;
    process.env.JWT_ACCESS_SECRET = 'a'.repeat(32); process.env.JWT_REFRESH_SECRET = 'a'.repeat(32);
    try { assert.throws(() => getAuthConfiguration(), /must be different/i); }
    finally {
      if (oldAccess === undefined) delete process.env.JWT_ACCESS_SECRET; else process.env.JWT_ACCESS_SECRET = oldAccess;
      if (oldRefresh === undefined) delete process.env.JWT_REFRESH_SECRET; else process.env.JWT_REFRESH_SECRET = oldRefresh;
    }
  });

  it('hashes passwords with Argon2id and verifies the result', async () => {
    const password = 'a long test-only password';
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 3 });
    assert.notEqual(passwordHash, password);
    assert.match(passwordHash, /^\$argon2id\$/);
    assert.equal(await argon2.verify(passwordHash, password), true);
    assert.equal(await argon2.verify(passwordHash, 'not the password'), false);
  });

  it('signs refresh tokens with the separate refresh secret and hashes them for persistence', () => {
    const oldAccess = process.env.JWT_ACCESS_SECRET; const oldRefresh = process.env.JWT_REFRESH_SECRET;
    process.env.JWT_ACCESS_SECRET = 'access-secret-test-'.padEnd(32, 'a');
    process.env.JWT_REFRESH_SECRET = 'refresh-secret-test-'.padEnd(32, 'b');
    try {
      const token = signRefreshToken({ _id: claims.sub });
      assert.equal(verifyRefreshToken(token).sub, claims.sub);
      assert.throws(() => jwt.verify(token, process.env.JWT_ACCESS_SECRET));
      assert.match(hashRefreshToken(token), /^[a-f\d]{64}$/);
      assert.notEqual(hashRefreshToken(token), token);
    } finally {
      if (oldAccess === undefined) delete process.env.JWT_ACCESS_SECRET; else process.env.JWT_ACCESS_SECRET = oldAccess;
      if (oldRefresh === undefined) delete process.env.JWT_REFRESH_SECRET; else process.env.JWT_REFRESH_SECRET = oldRefresh;
    }
  });

  it('requires strong and distinct JWT secrets in production configuration', () => {
    const input = { NODE_ENV: 'production', JWT_ACCESS_SECRET: 'a'.repeat(32), JWT_REFRESH_SECRET: 'b'.repeat(32) };
    assert.equal(validateEnvironment(input).NODE_ENV, 'production');
    assert.throws(() => validateEnvironment({ ...input, JWT_REFRESH_SECRET: input.JWT_ACCESS_SECRET }), /JWT_REFRESH_SECRET/);
    assert.throws(() => validateEnvironment({ ...input, JWT_REFRESH_SECRET: 'short' }), /JWT_REFRESH_SECRET/);
  });

  it('sets secure production refresh-cookie attributes', () => {
    const previous = process.env.NODE_ENV; process.env.NODE_ENV = 'production';
    try {
      const options = cookieOptions();
      assert.equal(options.httpOnly, true); assert.equal(options.secure, true);
      assert.equal(options.sameSite, 'lax'); assert.equal(options.path, '/api/v1/auth');
    } finally { if (previous === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous; }
  });

  it('validates and bounds audit-log query filters', () => {
    assert.equal(auditQuerySchema.safeParse({ page: '2', limit: '50', resourceType: 'stores' }).success, true);
    assert.equal(auditQuerySchema.safeParse({ page: '-1', limit: '5000' }).success, false);
    assert.equal(auditQuerySchema.safeParse({ resourceType: 'secrets' }).success, false);
  });

  it('stores parsed Express query values separately from the read-only query getter', () => {
    const requestObject = { query: { page: '2', limit: '10' } };
    let validationError;
    validate(auditQuerySchema, 'query')(requestObject, {}, (error) => { validationError = error; });
    assert.equal(validationError, undefined);
    assert.equal(requestObject.query.page, '2');
    assert.equal(requestObject.validatedQuery.page, 2);
  });

  it('returns a client error for malformed JSON without exposing a stack', async () => {
    const response = await request(app).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{ broken');
    assert.equal(response.status, 400); assert.equal(response.body.success, false);
    assert.equal(JSON.stringify(response.body).includes('stack'), false);
  });
});
