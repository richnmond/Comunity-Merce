import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  listUsersController,
  permissionsController,
  updateRoleController,
  updateStatusController,
} from './controller.js';
import { roleSchema, statusSchema } from './validation.js';

const router = Router();

router.use(authenticate);
router.get('/permissions', permissionsController);
router.get('/', authorize('*'), listUsersController);
router.patch('/:id/role', authorize('*'), validate(roleSchema), updateRoleController);
router.patch('/:id/status', authorize('*'), validate(statusSchema), updateStatusController);

export default router;
