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
import resellerRoutes from '../modules/reseller/reseller.routes';
import partnershipRoutes from '../modules/partnership/partnership.routes';
import chatRoutes from '../modules/chat/chat.routes';
import bannerRoutes from '../modules/banner/banner.routes';
import cartRoutes from '../modules/cart/cart.routes';
import addressRoutes from '../modules/address/address.routes';
import wishlistRoutes from '../modules/wishlist/wishlist.routes';

router.use('/auth', authRoutes);
router.use('/supplier', supplierRoutes);
router.use('/user', userRoutes);
router.use('/admin', adminRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/upload', uploadRoutes);
router.use('/reseller', resellerRoutes);
router.use('/partnership', partnershipRoutes);
router.use('/chat', chatRoutes);
router.use('/banners', bannerRoutes);
router.use('/cart', cartRoutes);
router.use('/addresses', addressRoutes);
router.use('/wishlist', wishlistRoutes);

export default router;
