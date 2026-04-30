import { Router } from 'express';
import { 
  requestProductPartnership, 
  getMyPartnershipRequests,
  getResellerRequests,
  respondToResellerRequest,
  getResellerPartners,
  updateResellerCustomization
} from './partnership.controller';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

// Reseller routes
router.post('/request', requireAuth, requireRole(['reseller']), requestProductPartnership);
router.get('/my-requests', requireAuth, requireRole(['reseller']), getMyPartnershipRequests);
router.put('/customization/:partnershipId', requireAuth, requireRole(['reseller']), updateResellerCustomization);

// Supplier routes
router.get('/incoming-requests', requireAuth, requireRole(['supplier']), getResellerRequests);
router.post('/respond/:partnershipId', requireAuth, requireRole(['supplier']), respondToResellerRequest);
router.get('/partners', requireAuth, requireRole(['supplier']), getResellerPartners);

export default router;
