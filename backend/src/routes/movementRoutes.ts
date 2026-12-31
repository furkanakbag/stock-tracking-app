import { Router } from 'express';
import * as movementController from '../controllers/movementController';

const router = Router();

router.get('/', movementController.list);
router.post('/', movementController.create);

export default router;
