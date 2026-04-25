import { Router } from 'express';

const router = Router();

router.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'AMJ Backend is running' });
});

import authRoutes from '../modules/auth/auth.routes';
import supplierRoutes from '../modules/supplier/supplier.routes';
import userRoutes from '../modules/user/user.routes';
import adminRoutes from '../modules/admin/admin.routes';
import productRoutes from '../modules/product/product.routes';
import categoryRoutes from '../modules/category/category.routes';
import uploadRoutes from '../modules/upload/upload.routes';

router.use('/auth', authRoutes);
router.use('/supplier', supplierRoutes);
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/upload', uploadRoutes);

export default router;
