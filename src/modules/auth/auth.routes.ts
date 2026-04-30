import { Router } from 'express';
import { authController } from './auth.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { sendOtpSchema, verifyOtpSchema, selectRoleSchema, adminLoginSchema } from './auth.validation';

const router = Router();

// Public routes
router.post('/send-otp', validate(sendOtpSchema), authController.sendOtp);
router.post('/verify-otp', validate(verifyOtpSchema), authController.verifyOtp);
router.post('/admin-login', validate(adminLoginSchema), authController.adminLogin);

// Protected routes
router.post('/select-role', requireAuth, validate(selectRoleSchema), authController.selectRole);
router.post('/change-phone/verify', requireAuth, validate(verifyOtpSchema), authController.changePhoneVerify);
router.post('/logout', requireAuth, authController.logout);

export default router;
