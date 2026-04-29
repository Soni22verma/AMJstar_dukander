import { Router } from 'express';
import { adminController } from './admin.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { requireRole } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { verifySupplierSchema, verifyResellerSchema, toggleUserStatusSchema } from './admin.validation';
import { ROLES } from '../../constants/roles';

const router = Router();

// All routes here require Admin role
router.use(requireAuth, requireRole(ROLES.ADMIN));

router.get('/stats', adminController.getStats);
router.get('/suppliers/pending', adminController.getPendingSuppliers);
router.get('/suppliers/all', adminController.getAllSuppliers);
router.get('/suppliers/:id/products', adminController.getSupplierProducts);
router.patch('/suppliers/:id/verify', validate(verifySupplierSchema), adminController.verifySupplier);

router.get('/products/pending', adminController.getPendingProducts);
router.get('/products/all', adminController.getAllProducts);
router.patch('/products/:id/verify', adminController.verifyProduct);

router.get('/resellers/pending', adminController.getPendingResellers);
router.get('/resellers/all', adminController.getAllResellers);
router.patch('/resellers/:id/verify', validate(verifyResellerSchema), adminController.verifyReseller);

router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/status', validate(toggleUserStatusSchema), adminController.toggleUserStatus);

export default router;
