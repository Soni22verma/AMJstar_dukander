import { Router } from 'express';
import { 
  onboardSupplier, 
  selectTier, 
  submitKYC, 
  getSupplierProfile,
  verifySupplier,
  saveDraft,
  requestEmailChange,
  verifyEmailChange,
  requestPhoneChange,
  verifyPhoneChange
} from './supplier.controller';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import { upload } from '../../middlewares/upload.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { 
  onboardSupplierSchema, 
  selectTierSchema, 
  submitKYCSchema, 
  verifySupplierSchema 
} from './supplier.validation';

const router = Router();

// Supplier specific routes
router.post('/onboard', requireAuth, requireRole(['supplier']), validate(onboardSupplierSchema), onboardSupplier);
router.post('/select-tier', requireAuth, requireRole(['supplier']), validate(selectTierSchema), selectTier);
router.post('/kyc', requireAuth, requireRole(['supplier']), validate(submitKYCSchema), submitKYC);
router.post('/upload-doc', requireAuth, requireRole(['supplier']), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ url: (req.file as any).path });
});
router.post('/draft', requireAuth, requireRole(['supplier']), saveDraft);
router.get('/me', requireAuth, requireRole(['supplier']), getSupplierProfile);
router.post('/request-email-change', requireAuth, requireRole(['supplier']), requestEmailChange);
router.get('/verify-email-change', verifyEmailChange);
router.post('/request-phone-change', requireAuth, requireRole(['supplier']), requestPhoneChange);
router.post('/verify-phone-change', requireAuth, requireRole(['supplier']), verifyPhoneChange);

// Admin routes
router.patch('/admin/:id/verify', requireAuth, requireRole(['admin']), validate(verifySupplierSchema), verifySupplier);

export default router;
