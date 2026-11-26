import mongoose from 'mongoose';
import Community from '../communities/model.js';
import Membership from './model.js';

function ensureDatabaseConnected() {
  if (mongoose.connection.readyState !== 1) {
    throw Object.assign(new Error('Membership service is unavailable because MongoDB is disconnected.'), { statusCode: 503 });
  }
}

function publicMembership(membership) {
  const user = membership.user && typeof membership.user === 'object'
    ? {
        id: String(membership.user._id),
        firstName: membership.user.firstName,
        lastName: membership.user.lastName,
        email: membership.user.email,
      }
    : { id: String(membership.user) };
  const community = membership.community && typeof membership.community === 'object'
    ? {
        id: String(membership.community._id),
        name: membership.community.name,
        slug: membership.community.slug,
        isActive: membership.community.isActive,
      }
    : { id: String(membership.community) };

  return {
    id: String(membership._id),
    user,
    community,
    status: membership.status,
    role: membership.role,
    requestedAt: membership.requestedAt,
    reviewedAt: membership.reviewedAt,
    reviewedBy: membership.reviewedBy ? String(membership.reviewedBy) : undefined,
    rejectionReason: membership.rejectionReason,
  };
}

async function assertCanManageCommunity(communityId, actor) {
  if (!mongoose.isValidObjectId(communityId)) return false;
  if (actor.role === 'super_admin') {
    return Boolean(await Community.exists({ _id: communityId }));
  }
  if (actor.role !== 'community_admin') return false;
  return Boolean(await Community.exists({
    _id: communityId,
    administrators: actor._id,
  }));
}

export async function requestMembership(communityId, userId) {
  ensureDatabaseConnected();
  if (!mongoose.isValidObjectId(communityId)) {
    throw Object.assign(new Error('Active community not found.'), { statusCode: 404 });
  }
  const community = await Community.findOne({ _id: communityId, isActive: true }).select('_id');
  if (!community) throw Object.assign(new Error('Active community not found.'), { statusCode: 404 });

  let membership = await Membership.findOne({ user: userId, community: communityId });
  if (membership && ['pending', 'active'].includes(membership.status)) {
    throw Object.assign(new Error('You already have a pending request or active membership.'), { statusCode: 409 });
  }

  if (membership) {
    membership.status = 'pending';
    membership.role = 'customer';
    membership.requestedAt = new Date();
    membership.reviewedAt = undefined;
    membership.reviewedBy = undefined;
    membership.rejectionReason = undefined;
    membership.leftAt = undefined;
    await membership.save();
  } else {
    membership = await Membership.create({
      user: userId,
      community: communityId,
      status: 'pending',
      role: 'customer',
      requestedAt: new Date(),
    });
  }

  await membership.populate('community', 'name slug');
  return publicMembership(membership);
}

export async function listMyMemberships(userId) {
  ensureDatabaseConnected();
  const memberships = await Membership.find({ user: userId })
    .populate('community', 'name slug isActive')
    .sort({ requestedAt: -1 });
  return memberships.map(publicMembership);
}

export async function listCommunityMemberships(communityId, actor, status) {
  ensureDatabaseConnected();
  if (!(await assertCanManageCommunity(communityId, actor))) {
    throw Object.assign(new Error('Community not found or access denied.'), { statusCode: 404 });
  }

  const memberships = await Membership.find({
    community: communityId,
    ...(status ? { status } : {}),
  })
    .populate('user', 'firstName lastName email')
    .sort({ requestedAt: -1 });
  return memberships.map(publicMembership);
}

export async function decideMembership(membershipId, decision, actor) {
  ensureDatabaseConnected();
  if (!mongoose.isValidObjectId(membershipId)) {
    throw Object.assign(new Error('Membership request not found.'), { statusCode: 404 });
  }

  const membership = await Membership.findById(membershipId).populate('user', 'firstName lastName email');
  if (!membership || !(await assertCanManageCommunity(membership.community, actor))) {
    throw Object.assign(new Error('Membership request not found or access denied.'), { statusCode: 404 });
  }
  if (String(membership.user._id) === String(actor._id)) {
    throw Object.assign(new Error('You cannot review your own membership request.'), { statusCode: 403 });
  }
  if (membership.status !== 'pending') {
    throw Object.assign(new Error('Only pending membership requests can be reviewed.'), { statusCode: 409 });
  }

  const updatedMembership = await Membership.findOneAndUpdate(
    { _id: membership._id, community: membership.community, status: 'pending' },
    {
      $set: {
        status: decision.status,
        role: decision.status === 'active' ? decision.role || 'customer' : 'customer',
        reviewedAt: new Date(),
        reviewedBy: actor._id,
        ...(decision.status === 'rejected' ? { rejectionReason: decision.rejectionReason } : {}),
      },
      ...(decision.status === 'active' ? { $unset: { rejectionReason: 1 } } : {}),
    },
    { new: true, runValidators: true },
  )
    .populate('user', 'firstName lastName email')
    .populate('community', 'name slug isActive');

  if (!updatedMembership) {
    throw Object.assign(new Error('Only pending membership requests can be reviewed.'), { statusCode: 409 });
  }
  return publicMembership(updatedMembership);
}

export async function leaveCommunity(communityId, userId) {
  ensureDatabaseConnected();
  if (!mongoose.isValidObjectId(communityId)) {
    throw Object.assign(new Error('Community not found.'), { statusCode: 404 });
  }
  const community = await Community.findById(communityId).select('administrators');
  if (!community) throw Object.assign(new Error('Community not found.'), { statusCode: 404 });

  const membership = await Membership.findOne({ community: communityId, user: userId });
  if (!membership || !['pending', 'active'].includes(membership.status)) {
    throw Object.assign(new Error('Active or pending membership not found.'), { statusCode: 404 });
  }

  membership.status = 'left';
  membership.role = 'customer';
  membership.leftAt = new Date();
  membership.reviewedBy = undefined;
  membership.reviewedAt = undefined;
  community.administrators = community.administrators.filter(
    (administratorId) => String(administratorId) !== String(userId),
  );
  await Promise.all([membership.save(), community.save()]);
  await membership.populate('community', 'name slug');
  return publicMembership(membership);
}
