import { Router } from 'express';
import kategoriRoutes from './kategoriRoutes';
import urunRoutes from './urunRoutes';
import hareketRoutes from './hareketRoutes';
import stokDurumuRoutes from './stokDurumuRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use('/kategoriler', kategoriRoutes);
router.use('/urunler', urunRoutes);
router.use('/hareketler', hareketRoutes);
router.use('/stok-durumu', stokDurumuRoutes);

export default router;
