import {
  assignCommunityAdministrator,
  createCommunity,
  getCommunity,
  listCommunities,
  updateCommunity,
  updateCommunityStatus,
} from './service.js';

export async function listCommunitiesController(request, response, next) {
  try {
    const communities = await listCommunities({ user: request.user });
    response.status(200).json({ success: true, data: { communities } });
  } catch (error) {
    next(error);
  }
}

export async function getCommunityController(request, response, next) {
  try {
    const community = await getCommunity(request.params.id, request.user);
    return response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    return next(error);
  }
}

export async function createCommunityController(request, response, next) {
  try {
    const community = await createCommunity(request.body, request.user);
    response.locals.auditResourceId = community.id;
    response.status(201).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}

export async function updateCommunityController(request, response, next) {
  try {
    const community = await updateCommunity(request.params.id, request.body, request.user);
    response.locals.auditResourceId = community.id;
    response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}

export async function statusCommunityController(request, response, next) {
  try {
    const community = await updateCommunityStatus(request.params.id, request.body.isActive, request.user);
    response.locals.auditResourceId = community.id;
    response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}

export async function assignAdministratorController(request, response, next) {
  try {
    const community = await assignCommunityAdministrator(request.params.id, request.body.userId, request.user);
    response.locals.auditResourceId = community.id;
    response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}
