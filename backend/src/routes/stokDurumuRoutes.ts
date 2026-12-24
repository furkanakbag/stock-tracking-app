import { Router, Request, Response, NextFunction } from 'express';
import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';

const router = Router();

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const conditions: string[] = [];
    const replacements: Record<string, unknown> = {};

    if (req.query.kategori_id) {
      conditions.push('kategori_id = :kategoriId');
      replacements.kategoriId = Number(req.query.kategori_id);
    }

    if (req.query.durum === 'KRITIK' || req.query.durum === 'NORMAL') {
      conditions.push('stok_durumu = :durum');
      replacements.durum = req.query.durum;
    }

    if (req.query.sadece_aktif !== 'false') {
      conditions.push('aktif = true');
    }

    if (req.query.arama && String(req.query.arama).trim()) {
      conditions.push('(LOWER(urun_adi) LIKE :arama OR LOWER(sku) LIKE :arama)');
      replacements.arama = `%${String(req.query.arama).trim().toLowerCase()}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const satirlar = await sequelize.query(
      `SELECT
        urun_id,
        sku,
        urun_adi,
        kategori_id,
        kategori_adi,
        kritik_esik,
        aktif,
        toplam_giris,
        toplam_cikis,
        mevcut_stok,
        stok_durumu
       FROM v_stok_durumu
       ${whereClause}
       ORDER BY
         CASE WHEN stok_durumu = 'KRITIK' THEN 0 ELSE 1 END,
         mevcut_stok ASC,
         urun_adi ASC`,
      {
        replacements,
        type: QueryTypes.SELECT,
      }
    );

    res.json(satirlar);
  } catch (err) {
    next(err);
  }
});

export default router;