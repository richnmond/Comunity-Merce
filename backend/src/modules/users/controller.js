import {
  getCurrentPermissions,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from './service.js';

export async function listUsersController(_request, response, next) {
  try {
    const users = await listUsers();
    response.status(200).json({ success: true, data: { users } });
  } catch (error) {
    next(error);
  }
}

export async function updateRoleController(request, response, next) {
  try {
    const user = await updateUserRole(request.params.id, request.body.role, request.user);
    response.locals.auditResourceId = user.id;
    response.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function updateStatusController(request, response, next) {
  try {
    const user = await updateUserStatus(request.params.id, request.body.isActive, request.user);
    response.locals.auditResourceId = user.id;
    response.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function permissionsController(request, response, next) {
  try {
    response.status(200).json({
      success: true,
      data: {
        role: request.user.role,
        permissions: getCurrentPermissions(request.user.role),
      },
    });
  } catch (error) {
    next(error);
  }
}
