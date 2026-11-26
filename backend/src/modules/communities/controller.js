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
    const community = await getCommunity(request.params.id);
    if (!community.isActive && request.user?.role !== 'super_admin'
      && !community.administrators.some((administrator) => String(administrator.id) === String(request.user?._id))) {
      return next(Object.assign(new Error('Community not found.'), { statusCode: 404 }));
    }
    return response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    return next(error);
  }
}

export async function createCommunityController(request, response, next) {
  try {
    const community = await createCommunity(request.body, request.user);
    response.status(201).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}

export async function updateCommunityController(request, response, next) {
  try {
    const community = await updateCommunity(request.params.id, request.body, request.user);
    response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}

export async function statusCommunityController(request, response, next) {
  try {
    const community = await updateCommunityStatus(request.params.id, request.body.isActive, request.user);
    response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}

export async function assignAdministratorController(request, response, next) {
  try {
    const community = await assignCommunityAdministrator(request.params.id, request.body.userId, request.user);
    response.status(200).json({ success: true, data: { community } });
  } catch (error) {
    next(error);
  }
}
