import { Router, Request, Response, NextFunction } from 'express';
import { Kategori } from '../models';
import { HttpError } from '../utils/HttpError';

const router = Router();

// Tüm kategorileri listele
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const kategoriler = await Kategori.findAll({
      order: [['ad', 'ASC']],
    });
    res.json(kategoriler);
  } catch (err) {
    next(err);
  }
});

// Yeni kategori ekle
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { ad, aciklama } = req.body;

    if (!ad || typeof ad !== 'string' || !ad.trim()) {
      throw new HttpError(400, 'Kategori adı zorunludur.');
    }

    const kategori = await Kategori.create({
      ad: ad.trim(),
      aciklama: aciklama?.trim() || null,
    });

    res.status(201).json(kategori);
  } catch (err) {
    next(err);
  }
});

// Kategori sil (ürüne bağlıysa DB ForeignKeyConstraintError döner)
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const kategori = await Kategori.findByPk(id);

    if (!kategori) {
      throw new HttpError(404, 'Kategori bulunamadı.');
    }

    await kategori.destroy();
    res.json({ message: 'Kategori başarıyla silindi.' });
  } catch (err) {
    next(err);
  }
});

export default router;