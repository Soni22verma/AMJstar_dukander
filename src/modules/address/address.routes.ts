import { Router } from 'express';
import { addressController } from './address.controller';
import { requireAuth } from '../../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth as any);

router.get('/', addressController.getAddresses as any);
router.post('/', addressController.addAddress as any);
router.put('/:id', addressController.updateAddress as any);
router.delete('/:id', addressController.deleteAddress as any);
router.patch('/:id/default', addressController.setDefaultAddress as any);

export default router;
