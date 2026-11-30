import { Route, Routes } from 'react-router-dom';
import MarketplaceLayout from '../layouts/MarketplaceLayout.jsx';
import AdminPage from '../pages/admin/AdminPage.jsx';
import PlatformDashboardPage from '../pages/admin/PlatformDashboardPage.jsx';
import CommunityDashboardPage from '../pages/admin/CommunityDashboardPage.jsx';
import UserManagementPage from '../pages/admin/UserManagementPage.jsx';
import PlatformStoresPage from '../pages/admin/PlatformStoresPage.jsx';
import AuditLogsPage from '../pages/admin/AuditLogsPage.jsx';
import BusinessDashboardPage from '../pages/vendor/BusinessDashboardPage.jsx';
import AccountPage from '../pages/common/AccountPage.jsx';
import ForbiddenPage from '../pages/public/ForbiddenPage.jsx';
import SignInPage from '../pages/auth/SignInPage.jsx';
import CustomerPage from '../pages/customer/CustomerPage.jsx';
import DeliveryPage from '../pages/delivery/DeliveryPage.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import NotFoundPage from '../pages/public/NotFoundPage.jsx';
import VendorPage from '../pages/vendor/VendorPage.jsx';
import StoreManagementPage from '../pages/vendor/StoreManagementPage.jsx';
import { ROUTES } from '../constants/routes.js';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MarketplaceLayout />}>
        <Route path={ROUTES.home} element={<HomePage />} />
        <Route path={ROUTES.signIn} element={<SignInPage />} />
        <Route path={ROUTES.customer} element={<ProtectedRoute allowedRoles={['customer', 'business_owner', 'vendor_staff', 'community_admin', 'super_admin']}><CustomerPage /></ProtectedRoute>} />
        <Route path={ROUTES.vendor} element={<ProtectedRoute allowedRoles={['customer', 'business_owner', 'super_admin']}><VendorPage /></ProtectedRoute>} />
        <Route path={ROUTES.vendorDashboard} element={<ProtectedRoute allowedRoles={['business_owner']} allowedPermissions={['business.manage']}><BusinessDashboardPage /></ProtectedRoute>} />
        <Route path={ROUTES.stores} element={<ProtectedRoute allowedRoles={['business_owner', 'super_admin']}><StoreManagementPage /></ProtectedRoute>} />
        <Route path={`${ROUTES.stores}/new`} element={<ProtectedRoute allowedRoles={['business_owner', 'super_admin']}><StoreManagementPage /></ProtectedRoute>} />
        <Route path={`${ROUTES.stores}/:id`} element={<ProtectedRoute allowedRoles={['business_owner', 'super_admin']}><StoreManagementPage /></ProtectedRoute>} />
        <Route path={ROUTES.delivery} element={<ProtectedRoute allowedRoles={['delivery_agent', 'super_admin']}><DeliveryPage /></ProtectedRoute>} />
        <Route path={ROUTES.admin} element={<ProtectedRoute allowedRoles={['super_admin']} allowedPermissions={['platform.dashboard']}><PlatformDashboardPage /></ProtectedRoute>} />
        <Route path={ROUTES.adminManagement} element={<ProtectedRoute allowedRoles={['community_admin', 'super_admin']}><AdminPage /></ProtectedRoute>} />
        <Route path={ROUTES.adminUsers} element={<ProtectedRoute allowedRoles={['super_admin']}><UserManagementPage /></ProtectedRoute>} />
        <Route path={ROUTES.adminStores} element={<ProtectedRoute allowedRoles={['super_admin']}><PlatformStoresPage /></ProtectedRoute>} />
        <Route path={ROUTES.auditLogs} element={<ProtectedRoute allowedRoles={['super_admin']}><AuditLogsPage /></ProtectedRoute>} />
        <Route path={ROUTES.communityAdmin} element={<ProtectedRoute allowedRoles={['community_admin']} allowedPermissions={['communities.manage']}><CommunityDashboardPage /></ProtectedRoute>} />
        <Route path={ROUTES.account} element={<ProtectedRoute allowedRoles={['customer', 'business_owner', 'vendor_staff', 'community_admin', 'super_admin', 'delivery_agent']}><AccountPage /></ProtectedRoute>} />
        <Route path={ROUTES.forbidden} element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
