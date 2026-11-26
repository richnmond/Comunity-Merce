import User from './model.js';
import { getPermissions } from '../../config/permissions.js';

export function publicUser(user) {
  return {
    id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}

export async function listUsers() {
  const users = await User.find({}).select('_id firstName lastName email role isActive roleAssignedAt roleAssignedBy').sort({ createdAt: -1 });
  return users.map(publicUser);
}

export async function updateUserRole(userId, role, assignedBy) {
  if (String(userId) === String(assignedBy._id) && role !== 'super_admin') {
    throw Object.assign(new Error('Super admins cannot remove their own super-admin role.'), { statusCode: 403 });
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { role, roleAssignedAt: new Date(), roleAssignedBy: assignedBy._id } },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw Object.assign(new Error('User not found.'), { statusCode: 404 });
  }
  return publicUser(user);
}

export async function updateUserStatus(userId, isActive, assignedBy) {
  if (!isActive && String(userId) === String(assignedBy._id)) {
    throw Object.assign(new Error('Users cannot deactivate their own account.'), { statusCode: 403 });
  }
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isActive } },
    { new: true, runValidators: true },
  );

  if (!user) {
    throw Object.assign(new Error('User not found.'), { statusCode: 404 });
  }
  return publicUser(user);
}

export function getCurrentPermissions(role) {
  return getPermissions(role);
}
