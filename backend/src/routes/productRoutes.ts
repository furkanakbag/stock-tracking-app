import { Router } from 'express';
import * as productController from '../controllers/productController';

const router = Router();

router.get('/', productController.list);
router.get('/:id', productController.getDetail);
router.post('/', productController.create);
router.put('/:id', productController.update);
router.patch('/:id/status', productController.updateStatus);
router.delete('/:id', productController.remove);

export default router;
