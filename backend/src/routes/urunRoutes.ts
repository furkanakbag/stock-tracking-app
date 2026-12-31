import { Router } from 'express';
import * as urunController from '../controllers/urunController';

const router = Router();

router.get('/', urunController.listele);
router.get('/:id', urunController.detay);
router.post('/', urunController.olustur);
router.put('/:id', urunController.guncelle);
router.patch('/:id/durum', urunController.durumDegistir);
router.delete('/:id', urunController.sil);

export default router;
