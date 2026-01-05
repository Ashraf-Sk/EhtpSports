import { Router } from 'express';
import * as messageController from '../controllers/messageController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/:id', messageController.getMessages);
router.post('/:id', authenticate, messageController.createMessage);

export default router;

