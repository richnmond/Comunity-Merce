import { getBusinessOverview, getCommunityOverview, getPlatformOverview, listAuditLogs, listPlatformStores } from './service.js';

export async function platformOverviewController(request, response, next) {
  try { response.json({ success: true, data: await getPlatformOverview() }); } catch (error) { next(error); }
}

export async function communityOverviewController(request, response, next) {
  try { response.json({ success: true, data: await getCommunityOverview(request.params.communityId, request.user) }); } catch (error) { next(error); }
}

export async function businessOverviewController(request, response, next) {
  try { response.json({ success: true, data: await getBusinessOverview(request.user._id) }); } catch (error) { next(error); }
}

export async function auditLogsController(request, response, next) {
  try { response.json({ success: true, data: await listAuditLogs(request.validatedQuery) }); } catch (error) { next(error); }
}

export async function platformStoresController(_request, response, next) {
  try { response.json({ success: true, data: { stores: await listPlatformStores() } }); } catch (error) { next(error); }
}
