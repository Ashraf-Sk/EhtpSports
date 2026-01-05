import { Router } from 'express';
import * as ratingController from '../controllers/ratingController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Get ratings for a user
router.get('/users/:userId', ratingController.getRatingsByUserId);

// Get average rating for a user
router.get('/users/:userId/average', ratingController.getUserAverageRating);

// Get ratings for a match
router.get('/matches/:matchId', ratingController.getRatingsByMatchId);

// Create rating for a match
router.post('/matches/:matchId', authenticate, ratingController.createRating);

// Update rating
router.put('/:id', authenticate, ratingController.updateRating);

// Delete rating
router.delete('/:id', authenticate, ratingController.deleteRating);

export default router;

