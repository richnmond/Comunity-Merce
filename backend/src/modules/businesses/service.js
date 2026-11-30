import mongoose from 'mongoose';
import Business from './model.js';
import Membership from '../memberships/model.js';
import Community from '../communities/model.js';
import User from '../users/model.js';

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function ensureDatabaseConnected() {
  if (mongoose.connection.readyState !== 1) {
    throw Object.assign(new Error('Business service is unavailable because MongoDB is disconnected.'), { statusCode: 503 });
  }
}

function publicBusiness(business) {
  const populatedCommunity = business.community && typeof business.community === 'object'
    ? {
        id: String(business.community._id),
        name: business.community.name,
        slug: business.community.slug,
      }
    : undefined;

  return {
    id: String(business._id),
    communityId: business.community ? String(business.community._id || business.community) : undefined,
    community: populatedCommunity,
    businessName: business.businessName,
    slug: business.slug,
    businessType: business.businessType,
    description: business.description,
    contact: business.contact,
    address: business.address,
    productCategories: business.productCategories,
    registrationNumber: business.registrationNumber,
    applicationStatus: business.applicationStatus,
    rejectionReason: business.rejectionReason,
    reviewedAt: business.reviewedAt,
    applicationHistory: business.applicationHistory?.map((entry) => ({
      status: entry.status,
      reason: entry.reason,
      changedAt: entry.changedAt,
      changedBy: entry.changedBy ? String(entry.changedBy._id || entry.changedBy) : undefined,
    })),
    submittedAt: business.submittedAt,
    createdAt: business.createdAt,
    updatedAt: business.updatedAt,
  };
}

function applyProfileFields(business, input) {
  if (input.businessName !== undefined) {
    business.businessName = input.businessName;
    business.slug = slugify(input.businessName);
  }
  if (input.businessType !== undefined) business.businessType = input.businessType;
  if (input.description !== undefined) business.description = input.description;
  if (input.email !== undefined) business.contact.email = input.email;
  if (input.phone !== undefined) business.contact.phone = input.phone;
  if (input.street !== undefined) business.address.street = input.street;
  if (input.city !== undefined) business.address.city = input.city;
  if (input.state !== undefined) business.address.state = input.state;
  if (input.postalCode !== undefined) business.address.postalCode = input.postalCode;
  if (input.country !== undefined) business.address.country = input.country;
  if (input.productCategories !== undefined) business.productCategories = input.productCategories;
  if (input.registrationNumber !== undefined) business.registrationNumber = input.registrationNumber;
}

export async function registerBusiness(input, owner) {
  ensureDatabaseConnected();
  const community = await Community.findOne({ _id: input.communityId, isActive: true }).select('_id');
  if (!community) {
    throw Object.assign(new Error('Choose an active community.'), { statusCode: 404 });
  }
  const membership = await Membership.findOne({
    user: owner._id,
    community: community._id,
    status: 'active',
  }).select('_id');
  if (!membership) {
    throw Object.assign(new Error('Join and get approved in this community before submitting a business application.'), { statusCode: 403 });
  }

  const slug = slugify(input.businessName);
  if (!slug) {
    throw Object.assign(new Error('Enter a business name containing letters or numbers.'), { statusCode: 400 });
  }

  const business = await Business.create({
    owner: owner._id,
    community: community._id,
    businessName: input.businessName,
    slug,
    businessType: input.businessType,
    description: input.description,
    contact: { email: input.email, phone: input.phone },
    address: {
      street: input.street,
      city: input.city,
      state: input.state,
      postalCode: input.postalCode,
      country: input.country,
    },
    productCategories: input.productCategories,
    registrationNumber: input.registrationNumber,
    applicationStatus: 'pending',
    submittedAt: new Date(),
    applicationHistory: [{
      status: 'pending',
      changedAt: new Date(),
      changedBy: owner._id,
    }],
  });

  await business.populate('community', 'name slug');
  return publicBusiness(business);
}

export async function listOwnedBusinesses(ownerId) {
  ensureDatabaseConnected();
  const businesses = await Business.find({ owner: ownerId })
    .populate('community', 'name slug')
    .sort({ createdAt: -1 });
  return businesses.map(publicBusiness);
}

export async function getOwnedBusiness(businessId, ownerId) {
  ensureDatabaseConnected();
  if (!mongoose.isValidObjectId(businessId)) {
    throw Object.assign(new Error('Business not found.'), { statusCode: 404 });
  }
  const business = await Business.findOne({ _id: businessId, owner: ownerId }).populate('community', 'name slug');
  if (!business) throw Object.assign(new Error('Business not found.'), { statusCode: 404 });
  return publicBusiness(business);
}

export async function updateOwnedBusiness(businessId, input, ownerId) {
  ensureDatabaseConnected();
  if (!mongoose.isValidObjectId(businessId)) {
    throw Object.assign(new Error('Business not found.'), { statusCode: 404 });
  }
  const business = await Business.findOne({ _id: businessId, owner: ownerId }).populate('community', 'name slug');
  if (!business) throw Object.assign(new Error('Business not found.'), { statusCode: 404 });
  if (!['pending', 'rejected'].includes(business.applicationStatus)) {
    throw Object.assign(new Error('Business profile changes are only available while the application is pending or rejected.'), { statusCode: 409 });
  }

  const wasRejected = business.applicationStatus === 'rejected';
  applyProfileFields(business, input);
  if (wasRejected) {
    business.applicationStatus = 'pending';
    business.submittedAt = new Date();
    business.reviewedAt = undefined;
    business.reviewedBy = undefined;
    business.rejectionReason = undefined;
    business.applicationHistory.push({
      status: 'pending',
      changedAt: new Date(),
      changedBy: ownerId,
    });
  }
  await business.save();
  await business.populate('community', 'name slug');
  return publicBusiness(business);
}

export async function listApplicationsForReview(actor, status = 'pending') {
  ensureDatabaseConnected();
  const filter = status ? { applicationStatus: status } : {};

  if (actor.role === 'community_admin') {
    const communities = await Community.find({ administrators: actor._id }).select('_id');
    filter.community = { $in: communities.map((community) => community._id) };
  } else if (actor.role !== 'super_admin') {
    throw Object.assign(new Error('You are not allowed to review business applications.'), { statusCode: 403 });
  }

  const applications = await Business.find(filter)
    .populate('owner', 'firstName lastName email')
    .populate('community', 'name slug')
    .populate('reviewedBy', 'firstName lastName email')
    .sort({ submittedAt: 1 });
  return applications.map((business) => ({
    ...publicBusiness(business),
    owner: business.owner ? {
      id: String(business.owner._id),
      firstName: business.owner.firstName,
      lastName: business.owner.lastName,
      email: business.owner.email,
    } : undefined,
    reviewedBy: business.reviewedBy ? {
      id: String(business.reviewedBy._id),
      firstName: business.reviewedBy.firstName,
      lastName: business.reviewedBy.lastName,
      email: business.reviewedBy.email,
    } : undefined,
  }));
}

export async function reviewBusinessApplication(businessId, decision, actor) {
  ensureDatabaseConnected();
  if (!mongoose.isValidObjectId(businessId)) {
    throw Object.assign(new Error('Business application not found.'), { statusCode: 404 });
  }

  const business = await Business.findById(businessId);
  if (!business) throw Object.assign(new Error('Business application not found.'), { statusCode: 404 });
  if (String(business.owner) === String(actor._id)) {
    throw Object.assign(new Error('Business owners cannot review their own applications.'), { statusCode: 403 });
  }
  if (actor.role === 'community_admin') {
    const assigned = await Community.exists({ _id: business.community, administrators: actor._id });
    if (!assigned) throw Object.assign(new Error('Business application not found.'), { statusCode: 404 });
  } else if (actor.role !== 'super_admin') {
    throw Object.assign(new Error('You are not allowed to review business applications.'), { statusCode: 403 });
  }
  if (business.applicationStatus !== 'pending') {
    throw Object.assign(new Error('Only pending applications can be reviewed.'), { statusCode: 409 });
  }

  const reviewedAt = new Date();
  const nextStatus = decision.status;
  const updated = await Business.findOneAndUpdate(
    { _id: business._id, applicationStatus: 'pending' },
    {
      $set: {
        applicationStatus: nextStatus,
        reviewedAt,
        reviewedBy: actor._id,
        ...(nextStatus === 'rejected' ? { rejectionReason: decision.rejectionReason } : {}),
      },
      ...(nextStatus === 'approved' ? { $unset: { rejectionReason: 1 } } : {}),
      $push: {
        applicationHistory: {
          status: nextStatus,
          ...(nextStatus === 'rejected' ? { reason: decision.rejectionReason } : {}),
          changedAt: reviewedAt,
          changedBy: actor._id,
        },
      },
    },
    { new: true, runValidators: true },
  );
  if (!updated) {
    throw Object.assign(new Error('Only pending applications can be reviewed.'), { statusCode: 409 });
  }

  if (nextStatus === 'approved') {
    await User.updateOne(
      { _id: business.owner, role: { $in: ['customer', 'business_owner'] } },
      {
        $set: {
          role: 'business_owner',
          roleAssignedAt: reviewedAt,
          roleAssignedBy: actor._id,
        },
      },
    );
  }

  await updated.populate([
    { path: 'owner', select: 'firstName lastName email' },
    { path: 'community', select: 'name slug' },
    { path: 'reviewedBy', select: 'firstName lastName email' },
  ]);
  return {
    ...publicBusiness(updated),
    owner: updated.owner ? {
      id: String(updated.owner._id),
      firstName: updated.owner.firstName,
      lastName: updated.owner.lastName,
      email: updated.owner.email,
    } : undefined,
  };
}
