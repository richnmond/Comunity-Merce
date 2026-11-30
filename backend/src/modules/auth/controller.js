import {
  getCurrentUser,
  login,
  logout,
  register,
  rotateRefreshToken,
} from './service.js';

function refreshMaxAge() {
  const ttl = process.env.JWT_REFRESH_TTL || '7d';
  const match = ttl.match(/^(\d+)([smhd])$/);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const unit = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[match[2]];
  return Number(match[1]) * unit;
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/v1/auth',
  };
}

export async function registerController(request, response, next) {
  try {
    const result = await register(request.body, request);
    response.cookie('refreshToken', result.refreshToken, { ...cookieOptions(), maxAge: refreshMaxAge() });
    response.status(201).json({ success: true, data: { user: result.user, accessToken: result.accessToken } });
  } catch (error) {
    next(error);
  }
}

export async function loginController(request, response, next) {
  try {
    const result = await login(request.body, request);
    response.cookie('refreshToken', result.refreshToken, { ...cookieOptions(), maxAge: refreshMaxAge() });
    response.status(200).json({ success: true, data: { user: result.user, accessToken: result.accessToken } });
  } catch (error) {
    next(error);
  }
}

export async function meController(request, response, next) {
  try {
    const user = await getCurrentUser(request.user);
    response.status(200).json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
}

export async function refreshController(request, response, next) {
  try {
    const refreshToken = request.cookies.refreshToken;
    if (!refreshToken) {
      return next(Object.assign(new Error('Refresh session is required.'), { statusCode: 401 }));
    }
    const result = await rotateRefreshToken(refreshToken, request);
    response.cookie('refreshToken', result.refreshToken, { ...cookieOptions(), maxAge: refreshMaxAge() });
    return response.status(200).json({
      success: true,
      data: { user: result.user, accessToken: result.accessToken },
    });
  } catch (error) {
    return next(error);
  }
}

export async function logoutController(request, response, next) {
  try {
    await logout(request.cookies.refreshToken, request.user._id);
    response.clearCookie('refreshToken', cookieOptions());
    response.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
}
