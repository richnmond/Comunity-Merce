import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import {
  loginController,
  logoutController,
  meController,
  refreshController,
  registerController,
} from './controller.js';
import { loginSchema, registerSchema } from './validation.js';

const router = Router();

router.post('/register', validate(registerSchema), registerController);
router.post('/login', validate(loginSchema), loginController);
router.post('/refresh', refreshController);
router.get('/me', authenticate, meController);
router.post('/logout', authenticate, logoutController);

export default router;
