import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROUTES } from '../../constants/routes.js';
import ForbiddenPage from '../../pages/public/ForbiddenPage.jsx';
import { canAccessDashboard } from '../../utils/dashboardAccess.js';

export default function ProtectedRoute({ allowedRoles, allowedPermissions, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="px-5 py-24 text-center text-sm text-[#69776e]">Checking access...</div>;
  }

  if (!user) {
    return <Navigate to={ROUTES.signIn} replace state={{ from: location.pathname }} />;
  }

  if (!canAccessDashboard(user, { allowedRoles, allowedPermissions })) {
    return <ForbiddenPage />;
  }

  return children;
}
