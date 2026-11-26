import { Route, Routes } from 'react-router-dom';
import MarketplaceLayout from '../layouts/MarketplaceLayout.jsx';
import AdminPage from '../pages/admin/AdminPage.jsx';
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
        <Route path={ROUTES.vendor} element={<ProtectedRoute allowedRoles={['customer', 'business_owner', 'vendor_staff', 'super_admin']}><VendorPage /></ProtectedRoute>} />
        <Route path={ROUTES.stores} element={<ProtectedRoute allowedRoles={['business_owner', 'super_admin']}><StoreManagementPage /></ProtectedRoute>} />
        <Route path={`${ROUTES.stores}/new`} element={<ProtectedRoute allowedRoles={['business_owner', 'super_admin']}><StoreManagementPage /></ProtectedRoute>} />
        <Route path={`${ROUTES.stores}/:id`} element={<ProtectedRoute allowedRoles={['business_owner', 'super_admin']}><StoreManagementPage /></ProtectedRoute>} />
        <Route path={ROUTES.delivery} element={<ProtectedRoute allowedRoles={['delivery_agent', 'super_admin']}><DeliveryPage /></ProtectedRoute>} />
        <Route path={ROUTES.admin} element={<ProtectedRoute allowedRoles={['community_admin', 'super_admin']}><AdminPage /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
