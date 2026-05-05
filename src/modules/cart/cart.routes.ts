import { Router } from 'express';
import { cartController } from './cart.controller';
import { requireAuth } from '../../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth as any);

router.get('/', cartController.getCart as any);
router.post('/add', cartController.addToCart as any);
router.put('/update', cartController.updateQuantity as any);
router.delete('/:productId', cartController.removeFromCart as any);

export default router;
