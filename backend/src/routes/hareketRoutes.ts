import { Router } from 'express';
import * as hareketController from '../controllers/hareketController';

const router = Router();

router.get('/', hareketController.listele);
router.post('/', hareketController.olustur);

export default router;
