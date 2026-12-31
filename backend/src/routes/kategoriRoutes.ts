import { Router } from 'express';
import * as kategoriController from '../controllers/kategoriController';

const router = Router();

router.get('/', kategoriController.listele);
router.post('/', kategoriController.olustur);
router.delete('/:id', kategoriController.sil);

export default router;
