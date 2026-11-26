import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  decideMembershipController,
  leaveCommunityController,
  listCommunityMembershipsController,
  listMyMembershipsController,
  requestMembershipController,
} from './controller.js';
import { decideMembershipSchema, requestMembershipSchema } from './validation.js';

const router = Router();

router.use(authenticate);
router.get('/mine', listMyMembershipsController);
router.post('/', validate(requestMembershipSchema), requestMembershipController);
router.get('/community/:communityId', authorize('memberships.manage'), listCommunityMembershipsController);
router.patch('/:id/decision', authorize('memberships.manage'), validate(decideMembershipSchema), decideMembershipController);
router.delete('/community/:communityId', leaveCommunityController);

export default router;
