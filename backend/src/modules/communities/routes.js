import { Router } from 'express';
import { authenticate, optionalAuthenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  assignAdministratorController,
  createCommunityController,
  getCommunityController,
  listCommunitiesController,
  statusCommunityController,
  updateCommunityController,
} from './controller.js';
import {
  assignAdministratorSchema,
  createCommunitySchema,
  statusCommunitySchema,
  updateCommunitySchema,
} from './validation.js';

const router = Router();

router.get('/', optionalAuthenticate, listCommunitiesController);
router.get('/:id', optionalAuthenticate, getCommunityController);
router.post('/', authenticate, authorize('communities.manage'), validate(createCommunitySchema), createCommunityController);
router.patch('/:id', authenticate, authorize('communities.manage'), validate(updateCommunitySchema), updateCommunityController);
router.patch('/:id/status', authenticate, authorize('communities.manage'), validate(statusCommunitySchema), statusCommunityController);
router.post('/:id/administrators', authenticate, authorize('communities.manage'), validate(assignAdministratorSchema), assignAdministratorController);

export default router;
