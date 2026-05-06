import { Router } from 'express';
import { categoryController } from './category.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { ROLES } from '../../constants/roles';

const router = Router();

// Public routes
router.get('/', categoryController.getAll);

// Admin only routes
router.post('/', requireAuth, requireRole(ROLES.ADMIN), categoryController.create);
router.patch('/:id', requireAuth, requireRole(ROLES.ADMIN), categoryController.update);
router.delete('/:id', requireAuth, requireRole(ROLES.ADMIN), categoryController.delete);

// Subcategory admin routes
router.post('/:categoryId/subcategories', requireAuth, requireRole(ROLES.ADMIN), categoryController.createSubcategory);
router.patch('/subcategories/:subId', requireAuth, requireRole(ROLES.ADMIN), categoryController.updateSubcategory);
router.delete('/subcategories/:subId', requireAuth, requireRole(ROLES.ADMIN), categoryController.deleteSubcategory);

export default router;
