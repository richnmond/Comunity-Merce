import {
  getOwnedBusiness,
  listApplicationsForReview,
  listOwnedBusinesses,
  registerBusiness,
  reviewBusinessApplication,
  updateOwnedBusiness,
} from './service.js';

export async function registerBusinessController(request, response, next) {
  try {
    const business = await registerBusiness(request.body, request.user);
    response.locals.auditResourceId = business.id;
    response.status(201).json({ success: true, data: { business } });
  } catch (error) {
    next(error);
  }
}

export async function listOwnedBusinessesController(request, response, next) {
  try {
    const businesses = await listOwnedBusinesses(request.user._id);
    response.status(200).json({ success: true, data: { businesses } });
  } catch (error) {
    next(error);
  }
}

export async function getOwnedBusinessController(request, response, next) {
  try {
    const business = await getOwnedBusiness(request.params.id, request.user._id);
    response.status(200).json({ success: true, data: { business } });
  } catch (error) {
    next(error);
  }
}

export async function updateOwnedBusinessController(request, response, next) {
  try {
    const business = await updateOwnedBusiness(request.params.id, request.body, request.user._id);
    response.locals.auditResourceId = business.id;
    response.status(200).json({ success: true, data: { business } });
  } catch (error) {
    next(error);
  }
}

export async function listApplicationsForReviewController(request, response, next) {
  try {
    const allowedStatuses = ['pending', 'approved', 'rejected'];
    const status = request.query.status || 'pending';
    if (!allowedStatuses.includes(status)) {
      return next(Object.assign(new Error('Invalid application status filter.'), { statusCode: 400 }));
    }

    const applications = await listApplicationsForReview(request.user, status);
    response.status(200).json({ success: true, data: { applications } });
  } catch (error) {
    next(error);
  }
}

export async function reviewBusinessApplicationController(request, response, next) {
  try {
    const business = await reviewBusinessApplication(request.params.id, request.body, request.user);
    response.locals.auditResourceId = business.id;
    response.status(200).json({ success: true, data: { business } });
  } catch (error) {
    next(error);
  }
}
