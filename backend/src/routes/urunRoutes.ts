import { Router, Request, Response, NextFunction } from 'express';
import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Kategori, StokHareketi, Urun } from '../models';
import { HttpError } from '../utils/HttpError';

const router = Router();

// Tüm ürünleri kategorisiyle listele
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const urunler = await Urun.findAll({
      include: [
        {
          model: Kategori,
          as: 'kategori',
          attributes: ['id', 'ad'],
        },
      ],
      order: [['id', 'DESC']],
    });
    res.json(urunler);
  } catch (err) {
    next(err);
  }
});

// Tek ürün kartı: temel bilgi + v_stok_durumu özeti + kronolojik hareket geçmişi
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      throw new HttpError(400, 'Geçersiz ürün ID.');
    }

    const urun = await Urun.findByPk(id, {
      include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'ad'] }],
    });

    if (!urun) {
      throw new HttpError(404, 'Ürün bulunamadı.');
    }

    const [ozet] = await sequelize.query(
      'SELECT * FROM v_stok_durumu WHERE urun_id = :urunId',
      {
        replacements: { urunId: id },
        type: QueryTypes.SELECT,
      }
    );

    const hareketler = await StokHareketi.findAll({
      where: { urun_id: id },
      order: [['created_at', 'DESC'], ['id', 'DESC']],
    });

    res.json({ urun, ozet: ozet || null, hareketler });
  } catch (err) {
    next(err);
  }
});

// Yeni ürün ekle
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sku, ad, kategori_id, kritik_esik } = req.body;

    if (!sku || !String(sku).trim()) {
      throw new HttpError(400, 'SKU kodu zorunludur.');
    }
    if (!ad || !String(ad).trim()) {
      throw new HttpError(400, 'Ürün adı zorunludur.');
    }
    if (!kategori_id) {
      throw new HttpError(400, 'Kategori seçimi zorunludur.');
    }

    const kategori = await Kategori.findByPk(Number(kategori_id));
    if (!kategori) {
      throw new HttpError(400, 'Seçilen kategori bulunamadı.');
    }

    const esik = Number(kritik_esik ?? 5);
    if (!Number.isInteger(esik) || esik < 0) {
      throw new HttpError(400, 'Kritik stok eşiği 0 veya pozitif bir tam sayı olmalıdır.');
    }

    const urun = await Urun.create({
      sku: String(sku).trim().toUpperCase(),
      ad: String(ad).trim(),
      kategori_id: Number(kategori_id),
      kritik_esik: esik,
    });

    const detayliUrun = await Urun.findByPk(urun.id, {
      include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'ad'] }],
    });

    res.status(201).json(detayliUrun);
  } catch (err) {
    next(err);
  }
});

// Ürün güncelle
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const urun = await Urun.findByPk(id);
    if (!urun) {
      throw new HttpError(404, 'Ürün bulunamadı.');
    }

    const { sku, ad, kategori_id, kritik_esik } = req.body;

    if (!sku || !String(sku).trim() || !ad || !String(ad).trim() || !kategori_id) {
      throw new HttpError(400, 'SKU, ürün adı ve kategori alanları zorunludur.');
    }

    const esik = Number(kritik_esik ?? 0);
    if (!Number.isInteger(esik) || esik < 0) {
      throw new HttpError(400, 'Kritik eşik 0 veya daha büyük tam sayı olmalıdır.');
    }

    await urun.update({
      sku: String(sku).trim().toUpperCase(),
      ad: String(ad).trim(),
      kategori_id: Number(kategori_id),
      kritik_esik: esik,
    });

    const guncel = await Urun.findByPk(id, {
      include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'ad'] }],
    });

    res.json(guncel);
  } catch (err) {
    next(err);
  }
});

// Yumuşak pasifleştirme / aktifleştirme
router.patch('/:id/durum', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const { aktif } = req.body;

    if (typeof aktif !== 'boolean') {
      throw new HttpError(400, 'aktif alanı boolean olmalıdır.');
    }

    const urun = await Urun.findByPk(id);
    if (!urun) {
      throw new HttpError(404, 'Ürün bulunamadı.');
    }

    await urun.update({ aktif });
    res.json({
      message: aktif ? 'Ürün tekrar aktifleştirildi.' : 'Ürün pasife alındı.',
      urun,
    });
  } catch (err) {
    next(err);
  }
});

// Kalıcı silme (hareket görmüş üründe DB ON DELETE RESTRICT devreye girer)
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const urun = await Urun.findByPk(id);

    if (!urun) {
      throw new HttpError(404, 'Ürün bulunamadı.');
    }

    await urun.destroy();
    res.json({ message: 'Ürün kalıcı olarak silindi.' });
  } catch (err) {
    next(err);
  }
});

export default router;