import { Router } from 'express';
import { productController } from './product.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { ROLES } from '../../constants/roles';

const router = Router();

// Public routes
router.get('/', productController.getAllPublic);
// Supplier routes
router.post('/', requireAuth, productController.create);
router.patch('/:id', requireAuth, productController.update);
router.delete('/:id', requireAuth, productController.delete);
router.get('/my-products', requireAuth, productController.getMyProducts);

// Public route with param should be after specific routes
router.get('/:id', productController.getById);

// Admin routes (In a real app, we'd have a requireRole('admin') middleware)
router.patch('/:id/verify', requireAuth, productController.verify);

export default router;
