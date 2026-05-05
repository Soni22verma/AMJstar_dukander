import { Router } from 'express';
import { bannerController } from './banner.controller';
import { requireAuth, requireRole } from '../../middlewares/auth.middleware';

const router = Router();

// Public routes
router.get('/active', bannerController.getActive.bind(bannerController));

// Admin routes
router.use(requireAuth, requireRole(['admin']));
router.post('/', bannerController.create.bind(bannerController));
router.get('/', bannerController.getAll.bind(bannerController));
router.put('/:id', bannerController.update.bind(bannerController));
router.delete('/:id', bannerController.delete.bind(bannerController));

export default router;
