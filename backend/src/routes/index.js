import { Router } from 'express';
import adminRoutes from '../modules/admin/routes.js';
import authRoutes from '../modules/auth/routes.js';
import businessesRoutes from '../modules/businesses/routes.js';
import cartRoutes from '../modules/cart/routes.js';
import communitiesRoutes from '../modules/communities/routes.js';
import deliveriesRoutes from '../modules/deliveries/routes.js';
import inventoryRoutes from '../modules/inventory/routes.js';
import membershipsRoutes from '../modules/memberships/routes.js';
import notificationsRoutes from '../modules/notifications/routes.js';
import ordersRoutes from '../modules/orders/routes.js';
import paymentsRoutes from '../modules/payments/routes.js';
import productsRoutes from '../modules/products/routes.js';
import reviewsRoutes from '../modules/reviews/routes.js';
import storesRoutes from '../modules/stores/routes.js';
import usersRoutes from '../modules/users/routes.js';
import healthRoutes from './health.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/communities', communitiesRoutes);
router.use('/memberships', membershipsRoutes);
router.use('/businesses', businessesRoutes);
router.use('/stores', storesRoutes);
router.use('/products', productsRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', ordersRoutes);
router.use('/payments', paymentsRoutes);
router.use('/deliveries', deliveriesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/admin', adminRoutes);

export default router;
