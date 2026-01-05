import { Router } from 'express';
import * as fieldController from '../controllers/fieldController';

const router = Router();

router.get('/', fieldController.getFields);
router.get('/:id/availability', fieldController.getFieldAvailability);
router.get('/conflicts/:date/:time', fieldController.checkConflicts);

export default router;

