import { Router } from 'express';
import { 
  onboardReseller, 
  getResellerProfile,
  updateResellerProfile
} from './reseller.controller';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { upload } from '../../middlewares/upload.middleware';
import { onboardResellerSchema } from './reseller.validation';

const router = Router();

// Reseller specific routes
router.post('/onboard', requireAuth, requireRole(['reseller']), validate(onboardResellerSchema), onboardReseller);

// Reusing the upload logic for reseller documents/logos
router.post('/upload-doc', requireAuth, requireRole(['reseller']), upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ url: (req.file as any).path });
});

router.get('/me', requireAuth, requireRole(['reseller']), getResellerProfile);
router.put('/profile', requireAuth, requireRole(['reseller']), updateResellerProfile);

export default router;
