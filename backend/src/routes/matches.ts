import { Router } from 'express';
import * as matchController from '../controllers/matchController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', matchController.getMatches);
router.get('/:id', matchController.getMatchById);
router.post('/', authenticate, matchController.createMatch);
router.put('/:id', authenticate, matchController.updateMatch);
router.delete('/:id', authenticate, matchController.cancelMatch);
router.post('/:id/join', authenticate, matchController.joinMatch);
router.post('/:id/leave', authenticate, matchController.leaveMatch);
router.get('/:id/players', matchController.getMatchPlayers);

export default router;

