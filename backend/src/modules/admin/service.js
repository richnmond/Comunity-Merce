import mongoose from 'mongoose';
import User from '../users/model.js';
import Community from '../communities/model.js';
import Membership from '../memberships/model.js';
import Business from '../businesses/model.js';
import Store from '../stores/model.js';
import AuditLog from './model.js';

function ensureDatabase() {
  if (mongoose.connection.readyState !== 1) throw Object.assign(new Error('Administrative reporting is unavailable because MongoDB is disconnected.'), { statusCode: 503 });
}

function mapAudit(record) {
  return {
    id: String(record._id), action: record.action, resourceType: record.resourceType,
    resourceId: record.resourceId ? String(record.resourceId) : undefined,
    outcome: record.outcome, statusCode: record.statusCode, context: record.context,
    createdAt: record.createdAt,
    actor: record.actor ? { id: String(record.actor._id), firstName: record.actor.firstName, lastName: record.actor.lastName, email: record.actor.email } : null,
  };
}

export async function getPlatformOverview() {
  ensureDatabase();
  const [users, communities, businesses, approvedBusinesses, pendingApplications, rejectedApplications, stores, recentActivities, recentVendorRegistrations] = await Promise.all([
    User.countDocuments(), Community.countDocuments(), Business.countDocuments(),
    Business.countDocuments({ applicationStatus: 'approved' }), Business.countDocuments({ applicationStatus: 'pending' }),
    Business.countDocuments({ applicationStatus: 'rejected' }), Store.countDocuments(),
    AuditLog.find().populate('actor', 'firstName lastName email').sort({ createdAt: -1 }).limit(12).lean(),
    Business.find().populate('owner', 'firstName lastName email').populate('community', 'name').sort({ submittedAt: -1 }).limit(8).lean(),
  ]);
  return {
    stats: { users, communities, businesses, approvedBusinesses, pendingApplications, rejectedApplications, stores },
    recentActivities: recentActivities.map(mapAudit),
    recentVendorRegistrations: recentVendorRegistrations.map((business) => ({
      id: String(business._id), name: business.businessName, status: business.applicationStatus,
      submittedAt: business.submittedAt,
      owner: business.owner ? { id: String(business.owner._id), firstName: business.owner.firstName, lastName: business.owner.lastName, email: business.owner.email } : null,
      community: business.community ? { id: String(business.community._id), name: business.community.name } : null,
    })),
  };
}

export async function getCommunityOverview(communityId, actor) {
  ensureDatabase();
  if (!mongoose.isValidObjectId(communityId)) throw Object.assign(new Error('Community not found.'), { statusCode: 404 });
  const community = await Community.findOne({ _id: communityId, administrators: actor._id }).populate('administrators', 'firstName lastName email');
  if (!community) throw Object.assign(new Error('Community not found or access denied.'), { statusCode: 404 });
  const [totalMembers, pendingMemberships, businesses, approvedBusinesses, pendingApplications, rejectedApplications, activities] = await Promise.all([
    Membership.countDocuments({ community: community._id, status: 'active' }),
    Membership.countDocuments({ community: community._id, status: 'pending' }),
    Business.countDocuments({ community: community._id }),
    Business.countDocuments({ community: community._id, applicationStatus: 'approved' }),
    Business.countDocuments({ community: community._id, applicationStatus: 'pending' }),
    Business.countDocuments({ community: community._id, applicationStatus: 'rejected' }),
    AuditLog.find({ community: community._id }).populate('actor', 'firstName lastName email').sort({ createdAt: -1 }).limit(12).lean(),
  ]);
  return {
    community: { id: String(community._id), name: community.name, slug: community.slug, description: community.description, location: community.location, isActive: community.isActive },
    stats: { totalMembers, pendingMemberships, businesses, approvedBusinesses, pendingApplications, rejectedApplications },
    recentActivities: activities.map(mapAudit),
  };
}

export async function getBusinessOverview(ownerId) {
  ensureDatabase();
  const [businesses, stores] = await Promise.all([
    Business.find({ owner: ownerId }).populate('community', 'name slug').sort({ createdAt: -1 }).lean(),
    Store.find({ owner: ownerId }).sort({ createdAt: -1 }).lean(),
  ]);
  return {
    businesses: businesses.map((item) => ({ id: String(item._id), businessName: item.businessName, businessType: item.businessType, description: item.description, applicationStatus: item.applicationStatus, rejectionReason: item.rejectionReason, submittedAt: item.submittedAt, community: item.community ? { id: String(item.community._id), name: item.community.name, slug: item.community.slug } : null, contact: item.contact, address: item.address })),
    stores: stores.map((item) => ({ id: String(item._id), businessId: String(item.business), name: item.name, slug: item.slug, description: item.description, logo: item.logo, coverImage: item.coverImage, status: item.status, address: item.address, hours: item.hours, timezone: item.timezone })),
  };
}

export async function listAuditLogs({ page = 1, limit = 30, resourceType } = {}) {
  ensureDatabase();
  const filter = resourceType ? { resourceType } : {};
  const [rows, total] = await Promise.all([
    AuditLog.find(filter).populate('actor', 'firstName lastName email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    AuditLog.countDocuments(filter),
  ]);
  return { logs: rows.map(mapAudit), page, limit, total, pages: Math.ceil(total / limit) };
}

export async function listPlatformStores() {
  ensureDatabase();
  const rows = await Store.find().populate('owner', 'firstName lastName email').sort({ createdAt: -1 }).limit(500).lean();
  return rows.map((store) => ({
    id: String(store._id), name: store.name, slug: store.slug, status: store.status,
    city: store.address?.city, state: store.address?.state, createdAt: store.createdAt,
    owner: store.owner ? { id: String(store.owner._id), firstName: store.owner.firstName, lastName: store.owner.lastName, email: store.owner.email } : null,
  }));
}
