import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import {
  getOwnedBusinessController,
  listApplicationsForReviewController,
  listOwnedBusinessesController,
  registerBusinessController,
  reviewBusinessApplicationController,
  updateOwnedBusinessController,
} from './controller.js';
import { createBusinessSchema, reviewBusinessSchema, updateBusinessSchema } from './validation.js';

const router = Router();

router.use(authenticate);
router.get('/review', authorize('businesses.review'), listApplicationsForReviewController);
router.patch('/:id/review', authorize('businesses.review'), validate(reviewBusinessSchema), reviewBusinessApplicationController);
router.get('/mine', listOwnedBusinessesController);
router.post('/', authorize('business.apply'), validate(createBusinessSchema), registerBusinessController);
router.get('/:id', getOwnedBusinessController);
router.patch('/:id', validate(updateBusinessSchema), updateOwnedBusinessController);

export default router;
