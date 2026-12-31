import { Router } from 'express';
import categoryRoutes from './categoryRoutes';
import productRoutes from './productRoutes';
import movementRoutes from './movementRoutes';
import stockStatusRoutes from './stockStatusRoutes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/movements', movementRoutes);
router.use('/stock-status', stockStatusRoutes);

export default router;
