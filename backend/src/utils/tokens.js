import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

export function getAuthConfiguration() {
  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;

  if (!accessSecret || accessSecret.length < 32) {
    throw Object.assign(new Error('JWT_ACCESS_SECRET must contain at least 32 characters.'), { statusCode: 500 });
  }
  if (!refreshSecret || refreshSecret.length < 32) {
    throw Object.assign(new Error('JWT_REFRESH_SECRET must contain at least 32 characters.'), { statusCode: 500 });
  }
  if (accessSecret === refreshSecret) {
    throw Object.assign(new Error('JWT access and refresh secrets must be different.'), { statusCode: 500 });
  }

  return {
    accessSecret,
    refreshSecret,
    accessTtl: process.env.JWT_ACCESS_TTL || '15m',
    refreshTtl: process.env.JWT_REFRESH_TTL || '7d',
  };
}

export function signAccessToken(user) {
  const { accessSecret, accessTtl } = getAuthConfiguration();
  return jwt.sign(
    { sub: String(user._id), role: user.role },
    accessSecret,
    { algorithm: 'HS256', expiresIn: accessTtl, issuer: 'comunity-merce', audience: 'comunity-merce-api' },
  );
}

export function signRefreshToken(user) {
  const { refreshSecret, refreshTtl } = getAuthConfiguration();
  return jwt.sign(
    { sub: String(user._id), tokenId: crypto.randomUUID() },
    refreshSecret,
    { algorithm: 'HS256', expiresIn: refreshTtl, issuer: 'comunity-merce', audience: 'comunity-merce-api' },
  );
}

export function verifyRefreshToken(token) {
  const { refreshSecret } = getAuthConfiguration();
  return jwt.verify(token, refreshSecret, {
    issuer: 'comunity-merce',
    audience: 'comunity-merce-api',
    algorithms: ['HS256'],
  });
}

export function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}
