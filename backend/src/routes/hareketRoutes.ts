import { Router, Request, Response, NextFunction } from 'express';
import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Kategori, StokHareketi, Urun } from '../models';
import { HareketTipi } from '../models/StokHareketi';
import { HttpError } from '../utils/HttpError';

const router = Router();

// Son stok hareketlerini ilişkili ürün ve kategoriyle listele
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const where: Record<string, unknown> = {};

    if (req.query.urun_id) {
      where.urun_id = Number(req.query.urun_id);
    }
    if (req.query.hareket_tipi === 'GIRIS' || req.query.hareket_tipi === 'CIKIS') {
      where.hareket_tipi = req.query.hareket_tipi;
    }

    const hareketler = await StokHareketi.findAll({
      where,
      include: [
        {
          model: Urun,
          as: 'urun',
          attributes: ['id', 'sku', 'ad', 'aktif'],
          include: [
            {
              model: Kategori,
              as: 'kategori',
              attributes: ['id', 'ad'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC'], ['id', 'DESC']],
      limit: 100,
    });

    res.json(hareketler);
  } catch (err) {
    next(err);
  }
});

// Yeni stok hareketi kaydet (Transaction + FOR UPDATE satır kilidi)
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { urun_id, hareket_tipi, miktar, aciklama } = req.body;

    const urunId = Number(urun_id);
    const adet = Number(miktar);
    const tip = String(hareket_tipi || '').toUpperCase() as HareketTipi;

    if (!Number.isInteger(urunId) || urunId <= 0) {
      throw new HttpError(400, 'Geçerli bir ürün seçmelisiniz.');
    }
    if (tip !== 'GIRIS' && tip !== 'CIKIS') {
      throw new HttpError(400, 'Hareket tipi GIRIS veya CIKIS olmalıdır.');
    }
    if (!Number.isInteger(adet) || adet <= 0) {
      throw new HttpError(400, 'Miktar sıfırdan büyük bir tam sayı olmalıdır.');
    }

    const olusanHareket = await sequelize.transaction(async (t) => {
      // Ürün satırını kilitle (FOR UPDATE): aynı ürün için eşzamanlı işlemleri sıraya sokar
      const urun = await Urun.findByPk(urunId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });

      if (!urun) {
        throw new HttpError(404, 'Seçilen ürün bulunamadı.');
      }
      if (!urun.aktif) {
        throw new HttpError(400, 'Pasif durumdaki bir ürüne stok hareketi işlenemez.');
      }

      if (tip === 'CIKIS') {
        const [stokSonuc] = await sequelize.query<{ mevcut_stok: number }>(
          `SELECT
            (
              COALESCE(SUM(CASE WHEN hareket_tipi = 'GIRIS' THEN miktar ELSE 0 END), 0) -
              COALESCE(SUM(CASE WHEN hareket_tipi = 'CIKIS' THEN miktar ELSE 0 END), 0)
            )::INTEGER AS mevcut_stok
           FROM stok_hareketleri
           WHERE urun_id = :urunId`,
          {
            replacements: { urunId },
            type: QueryTypes.SELECT,
            transaction: t,
          }
        );

        const mevcutStok = stokSonuc?.mevcut_stok ?? 0;

        if (adet > mevcutStok) {
          // Hata fırlatıldığında Sequelize transaction'ı otomatik ROLLBACK yapar
          throw new HttpError(
            400,
            `Yetersiz stok! "${urun.ad}" için mevcut stok ${mevcutStok} adet, talep edilen çıkış ${adet} adet. İşlem geri alındı.`
          );
        }
      }

      return StokHareketi.create(
        {
          urun_id: urunId,
          hareket_tipi: tip,
          miktar: adet,
          aciklama: aciklama ? String(aciklama).trim() : null,
        },
        { transaction: t }
      );
    });

    const detayliHareket = await StokHareketi.findByPk(olusanHareket.id, {
      include: [
        {
          model: Urun,
          as: 'urun',
          attributes: ['id', 'sku', 'ad', 'aktif'],
          include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'ad'] }],
        },
      ],
    });

    res.status(201).json(detayliHareket);
  } catch (err) {
    next(err);
  }
});

export default router;