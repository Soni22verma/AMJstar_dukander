import { Router } from 'express';
import { userController } from './user.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { updateProfileSchema, verifyEmailSchema } from './user.validation';

const router = Router();

// All user routes are protected by default (identity management)
router.get('/me', requireAuth, userController.getMe);
router.put('/profile', requireAuth, validate(updateProfileSchema), userController.updateProfile);
router.post('/send-verification-email', requireAuth, userController.sendVerificationEmail);
router.get('/verify-email', validate(verifyEmailSchema), userController.verifyEmail);

export default router;
