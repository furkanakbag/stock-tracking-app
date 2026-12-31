import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import { Kategori, StokHareketi, Urun } from '../models';
import { HttpError } from '../utils/HttpError';
import type { HareketFiltresi, HareketInput, HareketTipi } from '../types';

const urunInclude = {
  model: Urun,
  as: 'urun',
  attributes: ['id', 'sku', 'ad', 'aktif'],
  include: [{ model: Kategori, as: 'kategori', attributes: ['id', 'ad'] }],
};

// Son stok hareketlerini ilişkili ürün ve kategoriyle listele
export async function hareketleriListele(filtre: HareketFiltresi) {
  const where: Record<string, unknown> = {};

  if (filtre.urun_id) {
    where.urun_id = Number(filtre.urun_id);
  }
  if (filtre.hareket_tipi === 'GIRIS' || filtre.hareket_tipi === 'CIKIS') {
    where.hareket_tipi = filtre.hareket_tipi;
  }

  return StokHareketi.findAll({
    where,
    include: [urunInclude],
    order: [['created_at', 'DESC'], ['id', 'DESC']],
    limit: 100,
  });
}

// Yeni stok hareketi kaydet (Transaction + FOR UPDATE satır kilidi)
export async function hareketOlustur(input: HareketInput) {
  const { urun_id, hareket_tipi, miktar, aciklama } = input;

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
         FROM t_stok_hareketleri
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

  return StokHareketi.findByPk(olusanHareket.id, {
    include: [urunInclude],
  });
}
