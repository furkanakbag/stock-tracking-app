import { Router } from 'express';
import * as stokDurumuController from '../controllers/stokDurumuController';

const router = Router();

router.get('/', stokDurumuController.listele);

export default router;
