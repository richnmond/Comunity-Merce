import jwt from 'jsonwebtoken';
import User from '../modules/users/model.js';
import { getAuthConfiguration } from '../utils/tokens.js';

export async function authenticate(request, _response, next) {
  try {
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      return next(Object.assign(new Error('Authentication required.'), { statusCode: 401 }));
    }

    const { accessSecret } = getAuthConfiguration();
    const payload = jwt.verify(authorization.slice(7), accessSecret, {
      issuer: 'comunity-merce',
      audience: 'comunity-merce-api',
      algorithms: ['HS256'],
    });
    const user = await User.findById(payload.sub).select('_id firstName lastName email role isActive');

    if (!user || !user.isActive) {
      return next(Object.assign(new Error('Authentication required.'), { statusCode: 401 }));
    }

    request.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(Object.assign(new Error('Authentication required.'), { statusCode: 401 }));
    }
    return next(error);
  }
}

export async function optionalAuthenticate(request, _response, next) {
  if (!request.headers.authorization?.startsWith('Bearer ')) return next();

  try {
    return await authenticate(request, _response, next);
  } catch (error) {
    return next(error);
  }
}
