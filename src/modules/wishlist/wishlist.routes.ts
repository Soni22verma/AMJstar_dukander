import { Router } from 'express';
import wishlistController from './wishlist.controller';
import { requireAuth } from '../../middlewares/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', wishlistController.getWishlist);
router.post('/toggle', wishlistController.toggleWishlist);
router.delete('/', wishlistController.clearWishlist);

export default router;
