import { QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import type { StokDurumuFiltresi, StokDurumuRow } from '../types';

export async function stokDurumuListele(filtre: StokDurumuFiltresi) {
  const conditions: string[] = [];
  const replacements: Record<string, unknown> = {};

  if (filtre.kategori_id) {
    conditions.push('kategori_id = :kategoriId');
    replacements.kategoriId = Number(filtre.kategori_id);
  }

  if (filtre.durum === 'KRITIK' || filtre.durum === 'NORMAL') {
    conditions.push('stok_durumu = :durum');
    replacements.durum = filtre.durum;
  }

  if (filtre.sadece_aktif !== 'false') {
    conditions.push('aktif = true');
  }

  if (filtre.arama && String(filtre.arama).trim()) {
    conditions.push('(LOWER(urun_adi) LIKE :arama OR LOWER(sku) LIKE :arama)');
    replacements.arama = `%${String(filtre.arama).trim().toLowerCase()}%`;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return sequelize.query<StokDurumuRow>(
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
}
