import argon2 from 'argon2';
import RefreshSession from './model.js';
import User from '../users/model.js';
import {
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/tokens.js';

function publicUser(user) {
  return {
    id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
  };
}

function refreshExpiry() {
  const ttl = process.env.JWT_REFRESH_TTL || '7d';
  const match = ttl.match(/^(\d+)([smhd])$/);
  if (!match) return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const unit = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[match[2]];
  return new Date(Date.now() + Number(match[1]) * unit);
}

async function createSession(user, request) {
  const refreshToken = signRefreshToken(user);
  const session = await RefreshSession.create({
    user: user._id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshExpiry(),
    userAgent: request.get('user-agent')?.slice(0, 500),
    ipAddress: request.ip?.slice(0, 100),
  });

  return { accessToken: signAccessToken(user), refreshToken, session };
}

export async function register(input, request) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw Object.assign(new Error('An account with this email already exists.'), { statusCode: 409 });
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 3,
  });
  const bootstrapEmail = process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const shouldBootstrap = Boolean(bootstrapEmail && input.email === bootstrapEmail);
  const user = await User.create({
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    passwordHash,
    ...(shouldBootstrap ? { role: 'super_admin', roleAssignedAt: new Date() } : {}),
  });

  const session = await createSession(user, request);
  return { user: publicUser(user), ...session };
}

export async function login(input, request) {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  const invalid = Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });

  if (!user || !user.isActive) throw invalid;
  if (!(await argon2.verify(user.passwordHash, input.password))) throw invalid;

  const bootstrapEmail = process.env.BOOTSTRAP_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  if (bootstrapEmail && user.email === bootstrapEmail && user.role !== 'super_admin') {
    user.role = 'super_admin';
    user.roleAssignedAt = new Date();
  }

  user.lastLoginAt = new Date();
  await user.save();

  const session = await createSession(user, request);
  return { user: publicUser(user), ...session };
}

export async function getCurrentUser(user) {
  return publicUser(user);
}

export async function rotateRefreshToken(refreshToken, request) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw Object.assign(new Error('Refresh session is invalid or expired.'), { statusCode: 401 });
  }

  const session = await RefreshSession.findOne({
    tokenHash: hashRefreshToken(refreshToken),
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  });

  if (!session || String(session.user) !== payload.sub) {
    throw Object.assign(new Error('Refresh session is invalid or expired.'), { statusCode: 401 });
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) {
    throw Object.assign(new Error('Refresh session is invalid or expired.'), { statusCode: 401 });
  }

  const replacement = await createSession(user, request);
  const rotated = await RefreshSession.findOneAndUpdate(
    {
      _id: session._id,
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    },
    {
      $set: { revokedAt: new Date(), replacedBy: replacement.session._id },
    },
  );

  if (!rotated) {
    await RefreshSession.findByIdAndUpdate(replacement.session._id, {
      $set: { revokedAt: new Date() },
    });
    throw Object.assign(new Error('Refresh session is invalid or expired.'), { statusCode: 401 });
  }

  return { user: publicUser(user), accessToken: replacement.accessToken, refreshToken: replacement.refreshToken };
}

export async function logout(refreshToken, userId) {
  if (refreshToken) {
    await RefreshSession.updateOne(
      { tokenHash: hashRefreshToken(refreshToken), revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } },
    );
  } else if (userId) {
    await RefreshSession.updateMany(
      { user: userId, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } },
    );
  }
}
