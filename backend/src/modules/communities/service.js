import mongoose from 'mongoose';
import Community from './model.js';
import User from '../users/model.js';
import Membership from '../memberships/model.js';

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function publicCommunity(community, includeAdministrators = false) {
  const administrators = includeAdministrators ? (community.administrators || []).map((administrator) => (
    typeof administrator === 'object'
      ? {
          id: String(administrator._id),
          firstName: administrator.firstName,
          lastName: administrator.lastName,
          email: administrator.email,
        }
      : { id: String(administrator) }
  )) : [];

  return {
    id: String(community._id),
    name: community.name,
    slug: community.slug,
    description: community.description,
    location: community.location || {},
    isActive: community.isActive,
    administrators,
  };
}

async function assertCommunityAccess(communityId, user) {
  if (user.role === 'super_admin') return Community.findById(communityId);

  return Community.findOne({
    _id: communityId,
    administrators: user._id,
  });
}

export async function listCommunities({ user } = {}) {
  if (mongoose.connection.readyState !== 1) {
    throw Object.assign(new Error('Community service is unavailable because MongoDB is disconnected.'), { statusCode: 503 });
  }
  let filter = { isActive: true };
  if (user?.role === 'super_admin') {
    filter = {};
  } else if (user?.role === 'community_admin') {
    filter = { administrators: user._id };
  }
  const communities = await Community.find(filter)
    .populate('administrators', 'firstName lastName email')
    .sort({ createdAt: -1 });
  return communities.map((community) => publicCommunity(community, ['super_admin', 'community_admin'].includes(user?.role)));
}

export async function getCommunity(id, user) {
  if (mongoose.connection.readyState !== 1) {
    throw Object.assign(new Error('Community service is unavailable because MongoDB is disconnected.'), { statusCode: 503 });
  }
  if (!mongoose.isValidObjectId(id)) {
    throw Object.assign(new Error('Community not found.'), { statusCode: 404 });
  }
  const community = await Community.findById(id);
  if (!community) throw Object.assign(new Error('Community not found.'), { statusCode: 404 });
  const isSuperAdmin = user?.role === 'super_admin';
  const isAssignedAdmin = user?.role === 'community_admin' && community.administrators.some((id) => String(id) === String(user._id));
  if (!community.isActive && !isSuperAdmin && !isAssignedAdmin) throw Object.assign(new Error('Community not found.'), { statusCode: 404 });
  if (isSuperAdmin || isAssignedAdmin) await community.populate('administrators', 'firstName lastName email');
  return publicCommunity(community, isSuperAdmin || isAssignedAdmin);
}

export async function createCommunity(input, user) {
  if (user.role !== 'super_admin') {
    throw Object.assign(new Error('Only super administrators can create communities.'), { statusCode: 403 });
  }
  const slug = input.slug || slugify(input.name);
  if (!slug) throw Object.assign(new Error('A valid community slug is required.'), { statusCode: 400 });

  const duplicate = await Community.findOne({ slug });
  if (duplicate) throw Object.assign(new Error('A community with this slug already exists.'), { statusCode: 409 });

  const community = await Community.create({
    name: input.name,
    slug,
    description: input.description,
    location: { city: input.city, state: input.state },
    createdBy: user._id,
  });
  return publicCommunity(community, true);
}

export async function updateCommunity(id, input, user) {
  const community = await assertCommunityAccess(id, user);
  if (!community) throw Object.assign(new Error('Community not found or access denied.'), { statusCode: 404 });

  if (input.name) community.name = input.name;
  if (typeof input.description === 'string') community.description = input.description;
  if (typeof input.city === 'string') community.location.city = input.city;
  if (typeof input.state === 'string') community.location.state = input.state;
  community.updatedBy = user._id;
  await community.save();

  await community.populate('administrators', 'firstName lastName email');
  return publicCommunity(community, true);
}

export async function updateCommunityStatus(id, isActive, user) {
  const community = await assertCommunityAccess(id, user);
  if (!community) throw Object.assign(new Error('Community not found or access denied.'), { statusCode: 404 });

  community.isActive = isActive;
  community.updatedBy = user._id;
  await community.save();
  await community.populate('administrators', 'firstName lastName email');
  return publicCommunity(community, true);
}

export async function assignCommunityAdministrator(id, userId, actor) {
  if (actor.role !== 'super_admin') {
    throw Object.assign(new Error('Only super administrators can assign community administrators.'), { statusCode: 403 });
  }

  const community = await Community.findById(id);
  if (!community) throw Object.assign(new Error('Community not found.'), { statusCode: 404 });

  const user = await User.findById(userId);
  if (!user || !user.isActive) throw Object.assign(new Error('Active user not found.'), { statusCode: 404 });

  if (!community.administrators.some((administratorId) => String(administratorId) === String(user._id))) {
    community.administrators.push(user._id);
  }
  community.updatedBy = actor._id;
  user.role = 'community_admin';
  user.roleAssignedAt = new Date();
  user.roleAssignedBy = actor._id;
  await Promise.all([
    community.save(),
    user.save(),
    Membership.findOneAndUpdate(
      { user: user._id, community: community._id },
      {
        $set: {
          status: 'active',
          role: 'community_admin',
          reviewedAt: new Date(),
          reviewedBy: actor._id,
        },
        $setOnInsert: { requestedAt: new Date() },
        $unset: { rejectionReason: 1, leftAt: 1 },
      },
      { upsert: true, new: true, runValidators: true },
    ),
  ]);
  await community.populate('administrators', 'firstName lastName email');
  return publicCommunity(community, true);
}
