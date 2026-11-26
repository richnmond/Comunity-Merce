import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { createStoreController, getOwnedStoreController, listOwnedStoresController, listPublicStoresController, setStoreStatusController, updateOwnedStoreController, uploadStoreImageController } from './controller.js';
import { createStoreSchema, imageSchema, statusSchema, updateStoreSchema } from './validation.js';

const router = Router();
router.get('/public', listPublicStoresController);
router.get('/mine', authenticate, authorize('stores.manage'), listOwnedStoresController);
router.post('/', authenticate, authorize('stores.manage'), validate(createStoreSchema), createStoreController);
router.get('/:id', authenticate, authorize('stores.manage'), getOwnedStoreController);
router.patch('/:id', authenticate, authorize('stores.manage'), validate(updateStoreSchema), updateOwnedStoreController);
router.patch('/:id/status', authenticate, authorize('stores.manage'), validate(statusSchema), setStoreStatusController);
router.post('/:id/images', authenticate, authorize('stores.manage'), validate(imageSchema), uploadStoreImageController);
export default router;
