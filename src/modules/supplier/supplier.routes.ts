import { Router } from 'express';
import { 
  onboardSupplier, 
  selectTier, 
  submitKYC, 
  getSupplierProfile,
  verifySupplier,
  saveDraft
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
router.post('/onboard', requireAuth, requireRole(['supplier', 'reseller']), validate(onboardSupplierSchema), onboardSupplier);
router.post('/select-tier', requireAuth, requireRole(['supplier', 'reseller']), validate(selectTierSchema), selectTier);
router.post('/kyc', requireAuth, requireRole(['supplier', 'reseller']), validate(submitKYCSchema), submitKYC);
router.post('/upload-doc', requireAuth, requireRole(['supplier', 'reseller']), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ url: (req.file as any).path });
});
router.post('/draft', requireAuth, requireRole(['supplier', 'reseller']), saveDraft);
router.get('/me', requireAuth, requireRole(['supplier', 'reseller']), getSupplierProfile);

// Admin routes
router.patch('/admin/:id/verify', requireAuth, requireRole(['admin']), validate(verifySupplierSchema), verifySupplier);

export default router;
