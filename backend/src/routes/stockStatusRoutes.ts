import { Router } from 'express';
import * as stockStatusController from '../controllers/stockStatusController';

const router = Router();

router.get('/', stockStatusController.list);

export default router;
