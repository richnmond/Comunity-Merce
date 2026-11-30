import mongoose from 'mongoose';
import AuditLog from '../modules/admin/model.js';
import Business from '../modules/businesses/model.js';
import Store from '../modules/stores/model.js';
import Membership from '../modules/memberships/model.js';

const auditedRoots = new Set(['businesses', 'communities', 'memberships', 'stores', 'users']);
const objectIdPattern = /^[a-f\d]{24}$/i;

export function auditRequest(request, response, next) {
  response.once('finish', async () => {
    const segments = request.path.split('/').filter(Boolean);
    if (segments[0] !== 'api' || segments[1] !== 'v1' || !auditedRoots.has(segments[2])) return;
    if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(request.method)) return;

    const root = segments[2];
    const contextCommunityId = root === 'memberships' && segments[3] === 'community'
      ? segments[4]
      : root === 'memberships' && request.method === 'POST' ? request.body?.communityId
      : root === 'businesses' && request.method === 'POST' ? request.body?.communityId : undefined;
    const resourceId = response.locals.auditResourceId || segments.find((segment) => objectIdPattern.test(segment));
    let communityId = contextCommunityId || (root === 'communities' ? resourceId : undefined);
    if (mongoose.connection.readyState === 1 && !communityId && resourceId && objectIdPattern.test(String(resourceId)) && ['businesses', 'memberships', 'stores'].includes(root)) {
      try {
        if (root === 'businesses') communityId = (await Business.findById(resourceId).select('community').lean())?.community;
        else if (root === 'memberships') communityId = (await Membership.findById(resourceId).select('community').lean())?.community;
        else {
          const store = await Store.findById(resourceId).select('business').lean();
          if (store?.business) communityId = (await Business.findById(store.business).select('community').lean())?.community;
        }
      } catch (error) {
        console.warn('Audit community context could not be resolved:', error.message);
      }
    }
    const event = {
      ...(request.user?._id ? { actor: request.user._id } : {}),
      action: `${request.method.toLowerCase()}.${root}.${segments.slice(3).join('.') || 'collection'}`.slice(0, 120),
      resourceType: root,
      ...(resourceId && objectIdPattern.test(String(resourceId)) ? { resourceId } : {}),
      ...(communityId && objectIdPattern.test(String(communityId)) ? { community: communityId } : {}),
      outcome: response.statusCode >= 400 ? 'failure' : 'success',
      statusCode: response.statusCode,
      context: { method: request.method, path: request.path },
    };

    if (mongoose.connection.readyState === 1) await AuditLog.create(event).catch((error) => console.warn('Audit event could not be persisted:', error.message));
  });
  next();
}
