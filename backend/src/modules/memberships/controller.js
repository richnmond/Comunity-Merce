import {
  decideMembership,
  leaveCommunity,
  listCommunityMemberships,
  listMyMemberships,
  requestMembership,
} from './service.js';

export async function requestMembershipController(request, response, next) {
  try {
    const membership = await requestMembership(request.body.communityId, request.user._id);
    response.locals.auditResourceId = membership.id;
    response.status(201).json({ success: true, data: { membership } });
  } catch (error) {
    next(error);
  }
}

export async function listMyMembershipsController(request, response, next) {
  try {
    const memberships = await listMyMemberships(request.user._id);
    response.status(200).json({ success: true, data: { memberships } });
  } catch (error) {
    next(error);
  }
}

export async function listCommunityMembershipsController(request, response, next) {
  try {
    if (request.query.status && !['pending', 'active', 'rejected', 'left'].includes(request.query.status)) {
      return next(Object.assign(new Error('Invalid membership status filter.'), { statusCode: 400 }));
    }
    const memberships = await listCommunityMemberships(
      request.params.communityId,
      request.user,
      request.query.status,
    );
    response.status(200).json({ success: true, data: { memberships } });
  } catch (error) {
    next(error);
  }
}

export async function decideMembershipController(request, response, next) {
  try {
    const membership = await decideMembership(request.params.id, request.body, request.user);
    response.locals.auditResourceId = membership.id;
    response.status(200).json({ success: true, data: { membership } });
  } catch (error) {
    next(error);
  }
}

export async function leaveCommunityController(request, response, next) {
  try {
    const membership = await leaveCommunity(request.params.communityId, request.user._id);
    response.locals.auditResourceId = membership.id;
    response.status(200).json({ success: true, data: { membership } });
  } catch (error) {
    next(error);
  }
}
