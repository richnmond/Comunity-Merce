import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { auditLogsController, businessOverviewController, communityOverviewController, platformOverviewController, platformStoresController } from './controller.js';
import { auditQuerySchema } from './validation.js';

const router = Router();
router.use(authenticate);
router.get('/overview', authorize('platform.dashboard'), platformOverviewController);
router.get('/community/:communityId/overview', authorize('communities.manage'), communityOverviewController);
router.get('/business/overview', authorize('business.manage'), businessOverviewController);
router.get('/audit-logs', authorize('platform.audit_logs'), validate(auditQuerySchema, 'query'), auditLogsController);
router.get('/stores', authorize('stores.manage'), platformStoresController);
export default router;
