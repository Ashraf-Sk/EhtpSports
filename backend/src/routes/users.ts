import { Router } from 'express';
import * as userController from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/:id', userController.getUserProfile);
router.put('/:id', authenticate, userController.updateUserProfile);
router.get('/:id/matches', userController.getUserMatches);
router.get('/:id/stats', userController.getUserStats);

export default router;

