import { Router } from 'express';
import * as chatController from './chat.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';

const router = Router();

// All chat routes require authentication
router.use(requireAuth);

router.post('/conversation', chatController.getOrCreateConversation);
router.get('/conversations', chatController.getConversations);
router.get('/messages/:conversationId', chatController.getMessages);

export default router;
