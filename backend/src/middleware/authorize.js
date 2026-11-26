import { hasPermission } from '../config/permissions.js';

export function authorize(...requiredPermissions) {
  return function authorizeRequest(request, _response, next) {
    if (!request.user) {
      return next(Object.assign(new Error('Authentication required.'), { statusCode: 401 }));
    }

    const allowed = requiredPermissions.length === 0
      ? true
      : requiredPermissions.some((permission) => hasPermission(request.user.role, permission));

    if (!allowed) {
      return next(Object.assign(new Error('You do not have permission to perform this action.'), { statusCode: 403 }));
    }

    return next();
  };
}
